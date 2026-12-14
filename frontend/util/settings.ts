import { GroupOptions } from "../interfaces/Groups";
import { AppSettings } from "../interfaces/Settings";
import { SortOptions } from "./sortable";

export function fetchSettings() {
  const settings = localStorage.getItem(`uas_settings_global`);

  return JSON.parse(settings ?? "[]");
}

export function fetchSettingsForApp(appid: number): AppSettings {
  const appSettings = localStorage.getItem(`uas_settings_app_${appid}`);

  if (appSettings) return JSON.parse(appSettings);

  return {
    hideAchieved: false,
    groupBy: GroupOptions.DlcUpdate,
    reverseSort: false,
    sortBy: SortOptions.Default,
  };
}

export function storeSettingsForApp(appid: number, settings: AppSettings) {
  localStorage.setItem(`uas_settings_app_${appid}`, JSON.stringify(settings));
}
