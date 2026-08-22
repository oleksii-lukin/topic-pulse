/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as botOrchestrator from "../botOrchestrator.js";
import type * as botProfiles from "../botProfiles.js";
import type * as bots from "../bots.js";
import type * as cronLogger from "../cronLogger.js";
import type * as crons from "../crons.js";
import type * as data_holidayGenerator from "../data/holidayGenerator.js";
import type * as data_holidays_helpers from "../data/holidays/helpers.js";
import type * as data_holidays_internationalRules from "../data/holidays/internationalRules.js";
import type * as data_holidays_ukrainianRules from "../data/holidays/ukrainianRules.js";
import type * as data_holidays_usaRules from "../data/holidays/usaRules.js";
import type * as data_seedInterests from "../data/seedInterests.js";
import type * as eventRegistration from "../eventRegistration.js";
import type * as events from "../events.js";
import type * as generationCache from "../generationCache.js";
import type * as holidays from "../holidays.js";
import type * as http from "../http.js";
import type * as interests from "../interests.js";
import type * as queue from "../queue.js";
import type * as sessionPersistence from "../sessionPersistence.js";
import type * as sessions from "../sessions.js";
import type * as simulationLogger from "../simulationLogger.js";
import type * as simulationRuns from "../simulationRuns.js";
import type * as topics from "../topics.js";
import type * as users from "../users.js";
import type * as utils from "../utils.js";
import type * as vocabulary from "../vocabulary.js";
import type * as webrtc from "../webrtc.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  botOrchestrator: typeof botOrchestrator;
  botProfiles: typeof botProfiles;
  bots: typeof bots;
  cronLogger: typeof cronLogger;
  crons: typeof crons;
  "data/holidayGenerator": typeof data_holidayGenerator;
  "data/holidays/helpers": typeof data_holidays_helpers;
  "data/holidays/internationalRules": typeof data_holidays_internationalRules;
  "data/holidays/ukrainianRules": typeof data_holidays_ukrainianRules;
  "data/holidays/usaRules": typeof data_holidays_usaRules;
  "data/seedInterests": typeof data_seedInterests;
  eventRegistration: typeof eventRegistration;
  events: typeof events;
  generationCache: typeof generationCache;
  holidays: typeof holidays;
  http: typeof http;
  interests: typeof interests;
  queue: typeof queue;
  sessionPersistence: typeof sessionPersistence;
  sessions: typeof sessions;
  simulationLogger: typeof simulationLogger;
  simulationRuns: typeof simulationRuns;
  topics: typeof topics;
  users: typeof users;
  utils: typeof utils;
  vocabulary: typeof vocabulary;
  webrtc: typeof webrtc;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
