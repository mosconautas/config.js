import { SystemException } from "@mosconautas/error";

export class ConfigurationException extends SystemException {}

export class MissingConfigurationException extends ConfigurationException {
    constructor(
        public readonly key: string,
        message?: string,
    ) {
        super("missing-configuration", message ?? `Configuration value is required but not found "${key}"`);
    }
}
