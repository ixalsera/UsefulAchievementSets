import { SortOptions } from "../util/sortable";
import { GroupOptions } from "./Groups";

export interface AppSettings {
  sortBy: SortOptions;
  groupBy: GroupOptions;
  reverseSort: boolean;
  hideAchieved: boolean;
}
