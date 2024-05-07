// import { Configuration, IConfiguration } from "@mosconautas/config";
// import admin from "firebase-admin";

// import Reference = admin.database.Reference;

// export class FirebaseConfiguration extends Configuration implements IConfiguration {
//     constructor(private readonly _ref: Reference) {
//         super();

//         _ref.on("value", (snapshot) => {
//             super.load(snapshot.val());
//         });
//     }

//     public async set<T>(key: string, value: T): Promise<T> {
//         const setted = super.set(key, value);

//         this._ref.set(this._source);

//         return setted;
//     }

//     public async unset(key: string): Promise<boolean> {
//         try {
//             const unsetted = super.unset(key);

//             this._ref.set(this._source);

//             return unsetted;
//         } catch (error) {
//             return false;
//         }
//     }

//     public async clear(): Promise<void> {
//         await super.clear();
//         await this._ref.set(this._source);
//     }

//     public async load() {
//         await super.load(await this._ref.get().then((snapshot) => snapshot.val()));
//     }

//     [Symbol.dispose]() {
//         this._ref.off("value");
//     }
// }
