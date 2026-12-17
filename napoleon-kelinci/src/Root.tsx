import React from "react";
import { Composition } from "remotion";
import { KelinciShort } from "./videos/kelinci/KelinciShort";
import { TOTAL } from "./videos/kelinci/story";

export const Root: React.FC = () => (
  <Composition id="KelinciShort" component={KelinciShort} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
