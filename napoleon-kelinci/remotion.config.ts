// Remotion CLI config: jpeg stills, h264 output, no overwrite prompt.
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setOverwriteOutput(true);
