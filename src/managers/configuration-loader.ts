import { NotFoundError } from "@mosconautas/error";
import dotenv from "dotenv";
import cloneDeep from "lodash/cloneDeep";
import extend from "lodash/extend";
import { existsSync, readFileSync } from "node:fs";
import type {
    IConfigurationLoader,
    IEnvLoader,
    IJsonLoader,
    ITomlLoader,
    IXmlLoader,
    IYamlLoader,
    IYmlLoader,
} from "../configuration";

export abstract class ConfigurationLoader
    implements IConfigurationLoader, IEnvLoader, IXmlLoader, IYmlLoader, IYamlLoader, ITomlLoader, IJsonLoader
{
    protected _source: object = {};

    public get source(): object {
        return cloneDeep(this._source);
    }

    public async load(): Promise<void>;
    public async load(uri: string): Promise<void>;
    public async load(source: object): Promise<void>;
    public async load(sourceOrUri: object | string): Promise<void>;
    public async load(sourceOrUri?: object | string): Promise<void> {
        if (!sourceOrUri) {
            throw new TypeError("No source or uri provided");
        }

        if (typeof sourceOrUri === "string") {
            if (existsSync(sourceOrUri) === false) {
                throw new NotFoundError(`Configuration file not found: ${sourceOrUri}`);
            }

            const extension = sourceOrUri.split(".").pop();
            const text = readFileSync(sourceOrUri, "utf8");

            switch (extension) {
                case "env":
                    return this.env(text);
                case "yml":
                case "yaml":
                    return this.yml(text);
                case "xml":
                    return this.xml(text);
                case "toml":
                    return this.toml(text);
                case "json":
                    return this.json(text);
                default:
                    throw new Error(`Extension "${extension}" not suported.`);
            }
        }

        this._source = extend(this._source, sourceOrUri);
    }

    public env(env: string) {
        this.load(dotenv.parse(env));
    }

    public xml(xml: string): void {
        require("xml2js").parseString(xml, (error: Error, result: object) => {
            if (error) {
                throw error;
            }

            this.load(result);
        });
    }

    public yml(yaml: string): void {
        require("js-yaml").loadAll(yaml, (doc: object) => {
            this.load(doc);
        });
    }

    public yaml(yaml: string): void {
        this.yml(yaml);
    }

    public toml(toml: string): void {
        this.load(require("toml").parse(toml));
    }

    public json(json: string): void {
        this.load(JSON.parse(json));
    }
}
