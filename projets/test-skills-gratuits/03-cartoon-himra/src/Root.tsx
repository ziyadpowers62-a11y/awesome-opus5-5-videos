import React from "react";
import { Composition } from "remotion";
import { ToitShort, TOIT_FRAMES } from "./toit/Short";
export const Root: React.FC = () => <Composition id="ToitShort" component={ToitShort} durationInFrames={TOIT_FRAMES} fps={30} width={1080} height={1920} />;
