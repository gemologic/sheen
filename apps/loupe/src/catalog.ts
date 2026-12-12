import { componentIndex } from "./generated/component-index.ts";
import type { ComponentSummary } from "./generated/component-index.ts";

// Static icon exports share the Icon documentation.
export const inventory = componentIndex.filter(component => component.package !== "@gemologic/sheen-icons" || component.name === "Icon" || component.name === "DynamicIcon");

export function componentTerms(component: ComponentSummary): string[] {
  const words = component.name.replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(/([A-Z])([A-Z][a-z])/gu, "$1 $2");
  const aliases: Record<string, string> = {
    Input: "text field textbox", Select: "dropdown", Dialog: "modal", Toast: "notification snackbar",
    Switch: "toggle", PromptInput: "chat composer", Drawer: "side panel", CommandPalette: "command menu",
  };
  return [words, aliases[component.name], component.summary, component.category.replaceAll("-", " "), component.package].filter((term): term is string => Boolean(term));
}
