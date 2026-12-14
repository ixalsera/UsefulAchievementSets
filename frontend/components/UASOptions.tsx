import { DialogButtonSecondary } from "millennium";

import { useCollapse } from "../context/CollapseContext";
import { GroupOptions } from "../interfaces/Groups";
import { SteamIcons } from "../util/icons";
import { SortOptions } from "../util/sortable";
import { Select } from "./ui/Select";

interface SortAndFilterProps {
  sortBy: SortOptions;
  onSortSelected: (sortOrder: SortOptions) => void;
  sortOrder: boolean;
  onToggleSortOrder: () => void;
  hideAchievements: boolean;
  onToggleAchieved: () => void;
  filter: string;
  onFilterChange: (val: string) => void;
  clearCache: any;
  groupBy: GroupOptions;
  onGroupBySelected: (value: GroupOptions) => void;
}

export function UASOptions({
  sortBy,
  onSortSelected,
  sortOrder,
  onToggleSortOrder,
  hideAchievements,
  onToggleAchieved,
  filter,
  onFilterChange,
  clearCache,
  groupBy,
  onGroupBySelected,
}: SortAndFilterProps) {
  const { allCollapsed, setAll } = useCollapse();

  const sortingOptions = [
    { data: SortOptions.Default, label: "Default" },
    { data: SortOptions.UnlockDate, label: "Unlock Date" },
    { data: SortOptions.Name, label: "Name" },
    { data: SortOptions.Points, label: "Points" },
    { data: SortOptions.RarityHunters, label: "Rarity (SH)" },
    { data: SortOptions.RaritySteam, label: "Rarity (Steam)" },
  ];

  const groupingOptions = [
    { data: GroupOptions.Game, label: "Game" },
    { data: GroupOptions.DlcUpdate, label: "DLC & Update" },
    { data: GroupOptions.Dlc, label: "DLC" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "row", gap: "0.5rem", alignItems: "center" }}>
      <div
        className="uasOptionsLeft"
        style={{
          display: "flex",
          flexDirection: "row",
          gap: "1rem",
          alignItems: "center",
          justifyContent: "flex-start",
          flex: "1 1 0",
        }}
      >
        <div className="uasSort">
          <span style={{ fontWeight: "bold", marginLeft: "0.5rem" }}>Sort By</span>
          <div
            className="uasSortWidgets"
            style={{
              display: "flex",
              flexDirection: "row",
              gap: "0.5rem",
              alignItems: "center",
              justifyContent: "flex-start",
              flex: "1 1 0",
            }}
          >
            <Select options={sortingOptions} value={sortBy} onChange={onSortSelected} />
            <div
              style={{
                display: "inline-flex",
                cursor: "pointer",
                transition: "transform 150ms ease",
                transform: sortOrder ? "rotate(180deg)" : undefined,
              }}
            >
              <SteamIcons.SortDescending width="1em" height="1em" onClick={onToggleSortOrder} />
            </div>
          </div>
        </div>
        <div className="uasGroup">
          <span style={{ fontWeight: "bold", marginLeft: "0.5rem" }}>Group By</span>
          <Select options={groupingOptions} value={groupBy} onChange={onGroupBySelected} />
        </div>
      </div>
      <div
        className="uasOptionsCenter"
        style={{
          display: "flex",
          flexDirection: "row",
          gap: "0.5rem",
          alignItems: "center",
          justifyContent: "center",
          flex: "1 1 0",
        }}
      >
        <div
          className="achievementFilter"
          style={{
            display: "flex",
            alignItems: "center",
            cursor: "text",
            borderRadius: "2px",
            background: "var(--color-dull-4, #2a2e36)",
            padding: "0 var(--spacing-3)",
            boxShadow: "var(--box-shadow-elevation--1)",
            minHeight: "var(--control-height-2)",
            color: "var(--text-color)",
          }}
        >
          <div>
            <input
              style={{ all: "unset" }}
              type="text"
              placeholder="Search..."
              value={filter}
              onChange={(e) => onFilterChange(e.target.value)}
            />
          </div>
          <SteamIcons.Search width="0.8rem" height="0.8rem" />
        </div>
      </div>
      <div
        className="uasOptionsRight"
        style={{
          display: "flex",
          flexDirection: "row",
          gap: "0.5rem",
          alignItems: "center",
          justifyContent: "flex-end",
          flex: "1 1 0",
        }}
      >
        <DialogButtonSecondary
          style={{ width: "auto", paddingLeft: "1rem", paddingRight: "1rem" }}
          onClick={clearCache}
        >
          Clear Cache
        </DialogButtonSecondary>
        <DialogButtonSecondary
          style={{ width: "auto", paddingLeft: "1rem", paddingRight: "1rem" }}
          onClick={onToggleAchieved}
        >
          {hideAchievements ? "Show" : "Hide"} Achieved
        </DialogButtonSecondary>
        <div
          style={{
            display: "inline-flex",
            cursor: "pointer",
            transition: "transform 150ms ease",
            transform: allCollapsed ? "rotate(90deg)" : undefined,
          }}
          onClick={() => setAll(!allCollapsed)}
        >
          <SteamIcons.DoubleChevron width="2em" height="2em" />
        </div>
      </div>
    </div>
  );
}
