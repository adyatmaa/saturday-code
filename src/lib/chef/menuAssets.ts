import billRegisterSvg from "@/assets/chef/bill-register.svg";
import burgerSvg from "@/assets/chef/burger.svg";
import eggToastSvg from "@/assets/chef/egg-toast.svg";
import noodleBowlSvg from "@/assets/chef/noodle-bowl.svg";
import saladSvg from "@/assets/chef/salad.svg";
import sandwichSvg from "@/assets/chef/sandwich.svg";
import toastSvg from "@/assets/chef/toast.svg";
import type { ChefStepEvent } from "./helper";
import {
  CHEF_STEP_LABELS,
  type ChefOrderTarget,
  type ChefPrepStep,
} from "./levels";

export type ChefVessel = "plate" | "bowl";

export interface ChefMenuAsset {
  src: string;
  name: string;
  vessel: ChefVessel | "register";
}

export const getMenuAssetForOrder = (
  order: ChefOrderTarget,
): ChefMenuAsset => {
  if (order.kind === "bill") {
    return {
      src: billRegisterSvg,
      name: "Cash Register",
      vessel: "register",
    };
  }

  const layers = order.expectedLayers ?? [];

  if (layers.includes("noodle")) {
    return {
      src: noodleBowlSvg,
      name: "Noodle Bowl",
      vessel: "bowl",
    };
  }

  if (layers.includes("bun")) {
    return {
      src: burgerSvg,
      name: "Burger",
      vessel: "plate",
    };
  }

  if (layers[0] === "lettuce") {
    return {
      src: saladSvg,
      name: "Salad Bowl",
      vessel: "bowl",
    };
  }

  if (
    layers.includes("bread") &&
    layers.includes("toasted") &&
    layers.includes("egg")
  ) {
    return {
      src: eggToastSvg,
      name: "Egg Toast",
      vessel: "plate",
    };
  }

  if (layers.includes("bread") && layers.includes("toasted")) {
    return {
      src: toastSvg,
      name: "Buttered Toast",
      vessel: "plate",
    };
  }

  return {
    src: sandwichSvg,
    name: "Sandwich",
    vessel: "plate",
  };
};

export const getVesselForLayers = (
  layers: ChefPrepStep[],
  fallbackOrder?: ChefOrderTarget,
): ChefVessel => {
  if (layers.includes("noodle") || layers[0] === "lettuce") {
    return "bowl";
  }

  if (layers.length === 0 && fallbackOrder) {
    return getMenuAssetForOrder(fallbackOrder).vessel === "bowl"
      ? "bowl"
      : "plate";
  }

  return "plate";
};

export const buildKitchenNarration = (
  lastEvent: ChefStepEvent | null,
  isRunning: boolean,
  statusLabel: string,
  isBillLevel: boolean,
): string => {
  if (lastEvent && (isRunning || statusLabel !== "Ready")) {
    if (lastEvent.action === "call_enter") {
      const name = lastEvent.recipeName ?? lastEvent.detail ?? "recipe";
      const topFrame = lastEvent.callStack[lastEvent.callStack.length - 1];
      const argPairs = topFrame
        ? Object.entries(topFrame.params).map(
            ([key, val]) => `${key}=${String(val)}`,
          )
        : [];
      const argSuffix = argPairs.length > 0 ? `(${argPairs.join(", ")})` : "()";
      if (isRunning) {
        return `Calling recipe '${name}${argSuffix}'...`;
      }
    }

    if (lastEvent.action === "add_layer" && lastEvent.step) {
      const stepLabel = CHEF_STEP_LABELS[lastEvent.step] ?? lastEvent.step;
      return `Robot chef placed ${stepLabel} onto the prep dish.`;
    }

    if (lastEvent.action === "cook") {
      if (lastEvent.step === "toasted") {
        return "Toasting the bread golden brown...";
      }
      if (lastEvent.step === "grilled") {
        return "Grilling the patty over hot flames...";
      }
      return "Cooking the dish on the prep station...";
    }

    if (lastEvent.action === "serve_dish") {
      const targetLabel = lastEvent.detail ?? "the order";
      if (isRunning) {
        return `Ding! Served ${targetLabel} to the counter.`;
      }
    }

    if (lastEvent.action === "return_value" && lastEvent.lastReturn) {
      return `Recipe '${lastEvent.lastReturn.name}' returned ${lastEvent.lastReturn.value} coins.`;
    }

    if (lastEvent.action === "serve_bill") {
      const coins = lastEvent.billAmount ?? 0;
      if (isRunning) {
        return `Cash register printed a bill for ${coins} coins.`;
      }
    }

    if (lastEvent.action === "call_exit" && isRunning) {
      const name = lastEvent.recipeName ?? lastEvent.detail ?? "recipe";
      return `Finished recipe '${name}'.`;
    }
  }

  if (statusLabel === "Passed") {
    return isBillLevel
      ? "Every customer bill on the counter matched cleanly."
      : "Every order on the serving counter matched cleanly.";
  }

  if (statusLabel === "Check Recipe") {
    return "Compare each served order on the counter with the Order Queue above.";
  }

  if (isRunning) {
    return "Robot chef is cooking...";
  }

  if (isBillLevel) {
    return "Goal: Write a returning recipe to compute each coin total, then pass it to serve bill.";
  }

  return "Goal: Define a recipe, then call it to stack layers onto the prep dish and serve every order.";
};
