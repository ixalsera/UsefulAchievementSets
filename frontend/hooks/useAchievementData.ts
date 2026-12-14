import { AppAchievement } from "millennium";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Achievement, AchievementDetails, AchievementSet } from "../interfaces/Achievements";
import { AppAchievements, AppDetails } from "../interfaces/Apps";
import { GroupOptions, IGroup } from "../interfaces/Groups";
import { AppSettings } from "../interfaces/Settings";
import {
  fetchAchievementDetails,
  fetchAppInfo,
  fetchGroups,
  fetchUserAchievements,
} from "../util/dataFetcher";
import { fetchSettingsForApp, storeSettingsForApp } from "../util/settings";
import {
  sortByDefault,
  sortByName,
  sortByPoints,
  sortByPointsSteam,
  sortByRarityHunters,
  sortByRaritySteam,
  sortByUnlockDate,
  SortOptions,
} from "../util/sortable";

function determineCompletionStats(achievements: Achievement[]) {
  let achieved = 0;
  let completionPercentage = 0;

  for (const cheev of achievements) {
    if (cheev.rtUnlocked) achieved += 1;
  }

  if (achievements && achieved) completionPercentage = (achieved / achievements.length) * 100;

  return {
    achieved,
    completionPercentage,
  };
}

function sortAchievements(
  sortBy: SortOptions,
  achievements: Achievement[],
  reverse: boolean,
): Achievement[] {
  switch (sortBy) {
    case SortOptions.Default:
      achievements.sort((a, b) => {
        return reverse ? sortByDefault(b, a) : sortByDefault(a, b);
      });
      break;
    case SortOptions.RaritySteam:
      achievements.sort((a, b) => {
        return reverse ? sortByRaritySteam(b, a) : sortByRaritySteam(a, b);
      });
      break;
    case SortOptions.RarityHunters:
      achievements.sort((a, b) => {
        return reverse ? sortByRarityHunters(b, a) : sortByRarityHunters(a, b);
      });
      break;
    case SortOptions.Name:
      achievements.sort((a, b) => {
        return reverse ? sortByName(b, a) : sortByName(a, b);
      });
      break;
    case SortOptions.Points:
      achievements.sort((a, b) => {
        return reverse ? sortByPoints(b, a) : sortByPoints(a, b);
      });
      break;
    case SortOptions.PointsSteam:
      achievements.sort((a, b) => {
        return reverse ? sortByPointsSteam(b, a) : sortByPointsSteam(a, b);
      });
      break;
    case SortOptions.UnlockDate:
      achievements.sort((a, b) => {
        return reverse ? sortByUnlockDate(b, a) : sortByUnlockDate(a, b);
      });
      break;
  }

  return achievements;
}

function determineGroupName(group: IGroup, groupBy: GroupOptions): string {
  if (groupBy === GroupOptions.DlcUpdate && group.dlcAppName && group.name) {
    return `${group.dlcAppName} (${group.name})`;
  }
  if (groupBy === GroupOptions.Dlc) {
    return group.dlcAppName;
  }
  return group.dlcAppName ?? group.name;
}

async function loadAchievementData(appId: number, groupBy: string) {
  const [details, groups, info, achievements] = await Promise.all([
    fetchAchievementDetails(appId),
    fetchGroups(appId, groupBy),
    fetchAppInfo(appId),
    fetchUserAchievements(appId),
  ]);
  return { details, groups: groups.groups, info, achievements };
}

// Note to self: These are like Vue composables; if you remember those!
export function useAchievementData(appid: number) {
  const [achievementData, setAchievementData] = useState<Array<AchievementDetails>>();
  const [groups, setGroups] = useState<Array<IGroup> | null>(null);
  const [appInfo, setAppInfo] = useState<AppDetails | null>(null);
  const [achievements, setAchievements] = useState<Array<AppAchievement>>();
  const [sortBy, setSortBy] = useState<SortOptions>(fetchSettingsForApp(appid).sortBy);
  const [reverseSort, setReverseSort] = useState<boolean>(fetchSettingsForApp(appid).reverseSort);
  const [hideAchieved, setHideAchieved] = useState<boolean>(
    fetchSettingsForApp(appid).hideAchieved,
  );
  const [filter, setFilter] = useState<string>("");
  const [groupBy, setGroupBy] = useState<GroupOptions>(fetchSettingsForApp(appid).groupBy);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>();
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(undefined);
    setReloadKey((k) => k + 1);
  }, []);

  const toggleSortOrder = useCallback(() => {
    setReverseSort((s) => !s);
  }, []);

  const toggleAchieved = useCallback(() => {
    setHideAchieved((s) => !s);
  }, []);

  const app: AppAchievements | null = useMemo(() => {
    if (!achievementData || !achievements || !appInfo) return null;

    let baseSet: AchievementSet = {
      key: `base:${appInfo.appId}`,
      name: appInfo.name,
      appId: appInfo.appId,
      isDlc: false,
      achievementCount: 0,
      achievements: [],
      achieved: 0,
      completionPercentage: 0,
    };
    let groupSets: AchievementSet[] = [];

    const detailsById = new Map<string, AchievementDetails>(
      achievementData.map((d) => [d.apiName, d]),
    );
    const achievementsById = new Map<string, AppAchievement>(achievements.map((a) => [a.strID, a]));
    const ungrouped = new Set(achievementsById.keys());

    if (groups) {
      groupSets = groups.map((group, index): AchievementSet => {
        const name = determineGroupName(group, groupBy);
        const appId = group.dlcAppId ?? appInfo.appId;
        const isDlc = Boolean(group.dlcAppId);
        let cheevs: Achievement[] = [];

        for (const apiName of group.achievementApiNames) {
          const details = detailsById.get(apiName);
          const cheev = achievementsById.get(apiName);
          if (details && cheev) {
            cheevs.push({ ...cheev, ...details });
          }
          ungrouped.delete(apiName);
        }

        // Determine these before any filtering or hiding otherwise our set headers start to lie to us
        const completionStats = determineCompletionStats(cheevs);
        const achievementCount = cheevs.length;

        if (hideAchieved) cheevs = cheevs.filter((c) => !c.bAchieved);
        if (filter)
          cheevs = cheevs.filter(
            (c) =>
              c.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()) ||
              c.description.toLocaleLowerCase().includes(filter.toLocaleLowerCase()),
          );

        return {
          key: `group:${index}:${appId}:${group.name}`,
          name,
          appId,
          isDlc,
          achievementCount,
          achievements: sortAchievements(sortBy, cheevs, reverseSort),
          ...completionStats,
        };
      });
    }

    for (const id of ungrouped) {
      const details = detailsById.get(id);
      const cheev = achievementsById.get(id);
      if (details && cheev) {
        baseSet.achievements.push({ ...cheev, ...details });
      }
    }

    // Determine these before any filtering or hiding otherwise our set headers start to lie to us
    const compStats = determineCompletionStats(baseSet.achievements);
    baseSet.achievementCount = baseSet.achievements.length;

    if (hideAchieved) baseSet.achievements = baseSet.achievements.filter((c) => !c.bAchieved);
    if (filter)
      baseSet.achievements = baseSet.achievements.filter(
        (c) =>
          c.name.toLocaleLowerCase().includes(filter.toLocaleLowerCase()) ||
          c.description.toLocaleLowerCase().includes(filter.toLocaleLowerCase()),
      );
    baseSet.achievements = sortAchievements(sortBy, baseSet.achievements, reverseSort);

    baseSet = {
      ...baseSet,
      ...compStats,
    };

    return {
      ...appInfo,
      achievementSets: [baseSet, ...groupSets],
    };
  }, [
    achievementData,
    groups,
    groupBy,
    achievements,
    appInfo,
    sortBy,
    reverseSort,
    hideAchieved,
    filter,
  ]);

  useEffect(() => {
    let cancelled = false;

    loadAchievementData(appid, groupBy)
      .then((data) => {
        if (cancelled) return;
        setAchievementData(data.details);
        setGroups(data.groups);
        setAppInfo(data.info);
        setAchievements(data.achievements);
      })
      .catch((e) => {
        if (!cancelled) setError(String(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [appid, groupBy, reloadKey]);

  useEffect(() => {
    const appSettings: AppSettings = {
      groupBy,
      hideAchieved,
      reverseSort,
      sortBy,
    };
    storeSettingsForApp(appid, appSettings);
  }, [appid, groupBy, hideAchieved, reverseSort, sortBy]);

  return {
    achievementData,
    groups,
    appInfo,
    loading,
    error,
    achievements,
    app,
    sortBy,
    setSortBy,
    reverseSort,
    toggleSortOrder,
    hideAchieved,
    toggleAchieved,
    filter,
    setFilter,
    refetch,
    groupBy,
    setGroupBy,
  };
}
