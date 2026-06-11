import { useCssElement } from "react-native-css";
import React from "react";
import RNAnimated from "react-native-reanimated";
import { View as RNView } from "react-native";

const View = (props: React.ComponentProps<typeof RNView> & { className?: string }) =>
  useCssElement(RNView, props, { className: "style" });

export const Animated = {
  ...RNAnimated,
  View: RNAnimated.createAnimatedComponent(View),
};
