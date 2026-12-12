import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
// 50 % des cœurs disponibles : fonctionne sur toutes les machines.
Config.setConcurrency('50%');
