import get from "lodash/get";
import has from "lodash/has";
import set from "lodash/set";
import unset from "lodash/unset";
import type { IConfiguration } from "../configuration";
import { ConfigurationLoader } from "./configuration-loader";

export function config(uri: string): Configuration;
export function config(source: object): Configuration;
export function config(sourceOrUri: object | string): Configuration;
export function config(sourceOrUri: object | string): Configuration {
    return new Configuration(sourceOrUri);
}

export class Configuration extends ConfigurationLoader implements IConfiguration {
    protected static _instance: Configuration;
    public static get instance(): Configuration {
        if (!Configuration._instance) {
            Configuration._instance = new Configuration();
        }

        return Configuration._instance;
    }

    constructor();
    constructor(uri: string);
    constructor(source: object);
    constructor(sourceOrUri: object | string);
    constructor(sourceOrUri?: object | string) {
        super();

        if (sourceOrUri) {
            this.load(sourceOrUri);
        }
    }

    public get(key: string | string[]): string | null;
    public get<T = string | object>(key: string | string[], options?: { parse?(value: string): T }): T | null;
    public get<T = string | object>(key: string | string[], options?: { defaultValue: T; parse?(value: string): T }): T;
    public get<T = string | object>(): T | string | null {
        const key = arguments[0] as string;
        const options = arguments[1] as {
            parse?(value: string): T;
            defaultValue?: T;
        };

        const value = get<any, any>(this._source, key) ?? null;

        if (value === null) {
            return options?.defaultValue ?? null;
        }

        return options?.parse ? options.parse(value) : value;
    }

    public async set<T>(key: string | string[], value: T): Promise<T> {
        return set<T>(this._source, key, value);
    }

    public async unset(key: string | string[]): Promise<boolean> {
        return unset(this._source, key);
    }

    public has(key: string | string[]): boolean {
        return has(this._source, key);
    }

    public async clear(): Promise<void> {
        this._source = {};
    }
}
