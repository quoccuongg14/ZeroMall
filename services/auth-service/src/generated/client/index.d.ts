
/**
 * Client
**/

import * as runtime from './runtime/client.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model Shop
 * 
 */
export type Shop = $Result.DefaultSelection<Prisma.$ShopPayload>
/**
 * Model ShopPenaltyRecord
 * 
 */
export type ShopPenaltyRecord = $Result.DefaultSelection<Prisma.$ShopPenaltyRecordPayload>
/**
 * Model ShopFollow
 * 
 */
export type ShopFollow = $Result.DefaultSelection<Prisma.$ShopFollowPayload>
/**
 * Model AuditLog
 * 
 */
export type AuditLog = $Result.DefaultSelection<Prisma.$AuditLogPayload>
/**
 * Model UserAddress
 * 
 */
export type UserAddress = $Result.DefaultSelection<Prisma.$UserAddressPayload>
/**
 * Model ShopUpdateRequest
 * 
 */
export type ShopUpdateRequest = $Result.DefaultSelection<Prisma.$ShopUpdateRequestPayload>
/**
 * Model EmailOtp
 * 
 */
export type EmailOtp = $Result.DefaultSelection<Prisma.$EmailOtpPayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient({
 *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
 * })
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://pris.ly/d/client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient({
   *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
   * })
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://pris.ly/d/client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/orm/prisma-client/queries/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>

  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shop`: Exposes CRUD operations for the **Shop** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Shops
    * const shops = await prisma.shop.findMany()
    * ```
    */
  get shop(): Prisma.ShopDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shopPenaltyRecord`: Exposes CRUD operations for the **ShopPenaltyRecord** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ShopPenaltyRecords
    * const shopPenaltyRecords = await prisma.shopPenaltyRecord.findMany()
    * ```
    */
  get shopPenaltyRecord(): Prisma.ShopPenaltyRecordDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shopFollow`: Exposes CRUD operations for the **ShopFollow** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ShopFollows
    * const shopFollows = await prisma.shopFollow.findMany()
    * ```
    */
  get shopFollow(): Prisma.ShopFollowDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.auditLog`: Exposes CRUD operations for the **AuditLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AuditLogs
    * const auditLogs = await prisma.auditLog.findMany()
    * ```
    */
  get auditLog(): Prisma.AuditLogDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.userAddress`: Exposes CRUD operations for the **UserAddress** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more UserAddresses
    * const userAddresses = await prisma.userAddress.findMany()
    * ```
    */
  get userAddress(): Prisma.UserAddressDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.shopUpdateRequest`: Exposes CRUD operations for the **ShopUpdateRequest** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ShopUpdateRequests
    * const shopUpdateRequests = await prisma.shopUpdateRequest.findMany()
    * ```
    */
  get shopUpdateRequest(): Prisma.ShopUpdateRequestDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.emailOtp`: Exposes CRUD operations for the **EmailOtp** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EmailOtps
    * const emailOtps = await prisma.emailOtp.findMany()
    * ```
    */
  get emailOtp(): Prisma.EmailOtpDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 7.8.0
   * Query Engine version: 3c6e192761c0362d496ed980de936e2f3cebcd3a
   */
  export type PrismaVersion = {
    client: string
    engine: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import Bytes = runtime.Bytes
  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    User: 'User',
    Shop: 'Shop',
    ShopPenaltyRecord: 'ShopPenaltyRecord',
    ShopFollow: 'ShopFollow',
    AuditLog: 'AuditLog',
    UserAddress: 'UserAddress',
    ShopUpdateRequest: 'ShopUpdateRequest',
    EmailOtp: 'EmailOtp'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]



  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "user" | "shop" | "shopPenaltyRecord" | "shopFollow" | "auditLog" | "userAddress" | "shopUpdateRequest" | "emailOtp"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      Shop: {
        payload: Prisma.$ShopPayload<ExtArgs>
        fields: Prisma.ShopFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          findFirst: {
            args: Prisma.ShopFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          findMany: {
            args: Prisma.ShopFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          create: {
            args: Prisma.ShopCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          createMany: {
            args: Prisma.ShopCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          delete: {
            args: Prisma.ShopDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          update: {
            args: Prisma.ShopUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          deleteMany: {
            args: Prisma.ShopDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>[]
          }
          upsert: {
            args: Prisma.ShopUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPayload>
          }
          aggregate: {
            args: Prisma.ShopAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShop>
          }
          groupBy: {
            args: Prisma.ShopGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopCountArgs<ExtArgs>
            result: $Utils.Optional<ShopCountAggregateOutputType> | number
          }
        }
      }
      ShopPenaltyRecord: {
        payload: Prisma.$ShopPenaltyRecordPayload<ExtArgs>
        fields: Prisma.ShopPenaltyRecordFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopPenaltyRecordFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopPenaltyRecordFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          findFirst: {
            args: Prisma.ShopPenaltyRecordFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopPenaltyRecordFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          findMany: {
            args: Prisma.ShopPenaltyRecordFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>[]
          }
          create: {
            args: Prisma.ShopPenaltyRecordCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          createMany: {
            args: Prisma.ShopPenaltyRecordCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopPenaltyRecordCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>[]
          }
          delete: {
            args: Prisma.ShopPenaltyRecordDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          update: {
            args: Prisma.ShopPenaltyRecordUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          deleteMany: {
            args: Prisma.ShopPenaltyRecordDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopPenaltyRecordUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopPenaltyRecordUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>[]
          }
          upsert: {
            args: Prisma.ShopPenaltyRecordUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopPenaltyRecordPayload>
          }
          aggregate: {
            args: Prisma.ShopPenaltyRecordAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShopPenaltyRecord>
          }
          groupBy: {
            args: Prisma.ShopPenaltyRecordGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopPenaltyRecordGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopPenaltyRecordCountArgs<ExtArgs>
            result: $Utils.Optional<ShopPenaltyRecordCountAggregateOutputType> | number
          }
        }
      }
      ShopFollow: {
        payload: Prisma.$ShopFollowPayload<ExtArgs>
        fields: Prisma.ShopFollowFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopFollowFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopFollowFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          findFirst: {
            args: Prisma.ShopFollowFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopFollowFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          findMany: {
            args: Prisma.ShopFollowFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>[]
          }
          create: {
            args: Prisma.ShopFollowCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          createMany: {
            args: Prisma.ShopFollowCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopFollowCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>[]
          }
          delete: {
            args: Prisma.ShopFollowDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          update: {
            args: Prisma.ShopFollowUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          deleteMany: {
            args: Prisma.ShopFollowDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopFollowUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopFollowUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>[]
          }
          upsert: {
            args: Prisma.ShopFollowUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopFollowPayload>
          }
          aggregate: {
            args: Prisma.ShopFollowAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShopFollow>
          }
          groupBy: {
            args: Prisma.ShopFollowGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopFollowGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopFollowCountArgs<ExtArgs>
            result: $Utils.Optional<ShopFollowCountAggregateOutputType> | number
          }
        }
      }
      AuditLog: {
        payload: Prisma.$AuditLogPayload<ExtArgs>
        fields: Prisma.AuditLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AuditLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AuditLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          findFirst: {
            args: Prisma.AuditLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AuditLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          findMany: {
            args: Prisma.AuditLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>[]
          }
          create: {
            args: Prisma.AuditLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          createMany: {
            args: Prisma.AuditLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AuditLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>[]
          }
          delete: {
            args: Prisma.AuditLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          update: {
            args: Prisma.AuditLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          deleteMany: {
            args: Prisma.AuditLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AuditLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.AuditLogUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>[]
          }
          upsert: {
            args: Prisma.AuditLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AuditLogPayload>
          }
          aggregate: {
            args: Prisma.AuditLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAuditLog>
          }
          groupBy: {
            args: Prisma.AuditLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<AuditLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.AuditLogCountArgs<ExtArgs>
            result: $Utils.Optional<AuditLogCountAggregateOutputType> | number
          }
        }
      }
      UserAddress: {
        payload: Prisma.$UserAddressPayload<ExtArgs>
        fields: Prisma.UserAddressFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserAddressFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserAddressFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          findFirst: {
            args: Prisma.UserAddressFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserAddressFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          findMany: {
            args: Prisma.UserAddressFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>[]
          }
          create: {
            args: Prisma.UserAddressCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          createMany: {
            args: Prisma.UserAddressCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserAddressCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>[]
          }
          delete: {
            args: Prisma.UserAddressDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          update: {
            args: Prisma.UserAddressUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          deleteMany: {
            args: Prisma.UserAddressDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserAddressUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserAddressUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>[]
          }
          upsert: {
            args: Prisma.UserAddressUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserAddressPayload>
          }
          aggregate: {
            args: Prisma.UserAddressAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUserAddress>
          }
          groupBy: {
            args: Prisma.UserAddressGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserAddressGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserAddressCountArgs<ExtArgs>
            result: $Utils.Optional<UserAddressCountAggregateOutputType> | number
          }
        }
      }
      ShopUpdateRequest: {
        payload: Prisma.$ShopUpdateRequestPayload<ExtArgs>
        fields: Prisma.ShopUpdateRequestFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ShopUpdateRequestFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ShopUpdateRequestFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          findFirst: {
            args: Prisma.ShopUpdateRequestFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ShopUpdateRequestFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          findMany: {
            args: Prisma.ShopUpdateRequestFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>[]
          }
          create: {
            args: Prisma.ShopUpdateRequestCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          createMany: {
            args: Prisma.ShopUpdateRequestCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ShopUpdateRequestCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>[]
          }
          delete: {
            args: Prisma.ShopUpdateRequestDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          update: {
            args: Prisma.ShopUpdateRequestUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          deleteMany: {
            args: Prisma.ShopUpdateRequestDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ShopUpdateRequestUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ShopUpdateRequestUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>[]
          }
          upsert: {
            args: Prisma.ShopUpdateRequestUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ShopUpdateRequestPayload>
          }
          aggregate: {
            args: Prisma.ShopUpdateRequestAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateShopUpdateRequest>
          }
          groupBy: {
            args: Prisma.ShopUpdateRequestGroupByArgs<ExtArgs>
            result: $Utils.Optional<ShopUpdateRequestGroupByOutputType>[]
          }
          count: {
            args: Prisma.ShopUpdateRequestCountArgs<ExtArgs>
            result: $Utils.Optional<ShopUpdateRequestCountAggregateOutputType> | number
          }
        }
      }
      EmailOtp: {
        payload: Prisma.$EmailOtpPayload<ExtArgs>
        fields: Prisma.EmailOtpFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EmailOtpFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EmailOtpFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          findFirst: {
            args: Prisma.EmailOtpFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EmailOtpFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          findMany: {
            args: Prisma.EmailOtpFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          create: {
            args: Prisma.EmailOtpCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          createMany: {
            args: Prisma.EmailOtpCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EmailOtpCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          delete: {
            args: Prisma.EmailOtpDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          update: {
            args: Prisma.EmailOtpUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          deleteMany: {
            args: Prisma.EmailOtpDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EmailOtpUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EmailOtpUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          upsert: {
            args: Prisma.EmailOtpUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          aggregate: {
            args: Prisma.EmailOtpAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEmailOtp>
          }
          groupBy: {
            args: Prisma.EmailOtpGroupByArgs<ExtArgs>
            result: $Utils.Optional<EmailOtpGroupByOutputType>[]
          }
          count: {
            args: Prisma.EmailOtpCountArgs<ExtArgs>
            result: $Utils.Optional<EmailOtpCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://pris.ly/d/logging).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory
    /**
     * Prisma Accelerate URL allowing the client to connect through Accelerate instead of a direct database.
     */
    accelerateUrl?: string
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
    /**
     * SQL commenter plugins that add metadata to SQL queries as comments.
     * Comments follow the sqlcommenter format: https://google.github.io/sqlcommenter/
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   adapter,
     *   comments: [
     *     traceContext(),
     *     queryInsights(),
     *   ],
     * })
     * ```
     */
    comments?: runtime.SqlCommenterPlugin[]
  }
  export type GlobalOmitConfig = {
    user?: UserOmit
    shop?: ShopOmit
    shopPenaltyRecord?: ShopPenaltyRecordOmit
    shopFollow?: ShopFollowOmit
    auditLog?: AuditLogOmit
    userAddress?: UserAddressOmit
    shopUpdateRequest?: ShopUpdateRequestOmit
    emailOtp?: EmailOtpOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    follows: number
    addresses: number
  }

  export type UserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    follows?: boolean | UserCountOutputTypeCountFollowsArgs
    addresses?: boolean | UserCountOutputTypeCountAddressesArgs
  }

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountFollowsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopFollowWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountAddressesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserAddressWhereInput
  }


  /**
   * Count Type ShopCountOutputType
   */

  export type ShopCountOutputType = {
    staff: number
    followers: number
    updateRequests: number
    penaltyRecords: number
  }

  export type ShopCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    staff?: boolean | ShopCountOutputTypeCountStaffArgs
    followers?: boolean | ShopCountOutputTypeCountFollowersArgs
    updateRequests?: boolean | ShopCountOutputTypeCountUpdateRequestsArgs
    penaltyRecords?: boolean | ShopCountOutputTypeCountPenaltyRecordsArgs
  }

  // Custom InputTypes
  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopCountOutputType
     */
    select?: ShopCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountStaffArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountFollowersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopFollowWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountUpdateRequestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopUpdateRequestWhereInput
  }

  /**
   * ShopCountOutputType without action
   */
  export type ShopCountOutputTypeCountPenaltyRecordsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopPenaltyRecordWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserAvgAggregateOutputType = {
    codFailCount: number | null
    failedLoginAttempts: number | null
  }

  export type UserSumAggregateOutputType = {
    codFailCount: number | null
    failedLoginAttempts: number | null
  }

  export type UserMinAggregateOutputType = {
    id: string | null
    email: string | null
    password: string | null
    name: string | null
    role: string | null
    status: string | null
    blockedUntil: Date | null
    blockReason: string | null
    codFailCount: number | null
    codBlockedUntil: Date | null
    codBlockReason: string | null
    lastCodFailAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
    avatar: string | null
    gender: string | null
    birthday: string | null
    phoneNumber: string | null
    mustChangePassword: boolean | null
    emailVerified: boolean | null
    failedLoginAttempts: number | null
    loginLockedUntil: Date | null
    lastLoginAt: Date | null
    lastLoginIp: string | null
    shopId: string | null
    hubId: string | null
  }

  export type UserMaxAggregateOutputType = {
    id: string | null
    email: string | null
    password: string | null
    name: string | null
    role: string | null
    status: string | null
    blockedUntil: Date | null
    blockReason: string | null
    codFailCount: number | null
    codBlockedUntil: Date | null
    codBlockReason: string | null
    lastCodFailAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
    avatar: string | null
    gender: string | null
    birthday: string | null
    phoneNumber: string | null
    mustChangePassword: boolean | null
    emailVerified: boolean | null
    failedLoginAttempts: number | null
    loginLockedUntil: Date | null
    lastLoginAt: Date | null
    lastLoginIp: string | null
    shopId: string | null
    hubId: string | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    email: number
    password: number
    name: number
    role: number
    status: number
    blockedUntil: number
    blockReason: number
    codFailCount: number
    codBlockedUntil: number
    codBlockReason: number
    lastCodFailAt: number
    createdAt: number
    updatedAt: number
    avatar: number
    gender: number
    birthday: number
    phoneNumber: number
    mustChangePassword: number
    emailVerified: number
    failedLoginAttempts: number
    loginLockedUntil: number
    lastLoginAt: number
    lastLoginIp: number
    shopId: number
    hubId: number
    _all: number
  }


  export type UserAvgAggregateInputType = {
    codFailCount?: true
    failedLoginAttempts?: true
  }

  export type UserSumAggregateInputType = {
    codFailCount?: true
    failedLoginAttempts?: true
  }

  export type UserMinAggregateInputType = {
    id?: true
    email?: true
    password?: true
    name?: true
    role?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    codFailCount?: true
    codBlockedUntil?: true
    codBlockReason?: true
    lastCodFailAt?: true
    createdAt?: true
    updatedAt?: true
    avatar?: true
    gender?: true
    birthday?: true
    phoneNumber?: true
    mustChangePassword?: true
    emailVerified?: true
    failedLoginAttempts?: true
    loginLockedUntil?: true
    lastLoginAt?: true
    lastLoginIp?: true
    shopId?: true
    hubId?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    email?: true
    password?: true
    name?: true
    role?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    codFailCount?: true
    codBlockedUntil?: true
    codBlockReason?: true
    lastCodFailAt?: true
    createdAt?: true
    updatedAt?: true
    avatar?: true
    gender?: true
    birthday?: true
    phoneNumber?: true
    mustChangePassword?: true
    emailVerified?: true
    failedLoginAttempts?: true
    loginLockedUntil?: true
    lastLoginAt?: true
    lastLoginIp?: true
    shopId?: true
    hubId?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    email?: true
    password?: true
    name?: true
    role?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    codFailCount?: true
    codBlockedUntil?: true
    codBlockReason?: true
    lastCodFailAt?: true
    createdAt?: true
    updatedAt?: true
    avatar?: true
    gender?: true
    birthday?: true
    phoneNumber?: true
    mustChangePassword?: true
    emailVerified?: true
    failedLoginAttempts?: true
    loginLockedUntil?: true
    lastLoginAt?: true
    lastLoginIp?: true
    shopId?: true
    hubId?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _avg?: UserAvgAggregateInputType
    _sum?: UserSumAggregateInputType
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: string
    email: string
    password: string
    name: string
    role: string
    status: string
    blockedUntil: Date | null
    blockReason: string | null
    codFailCount: number
    codBlockedUntil: Date | null
    codBlockReason: string | null
    lastCodFailAt: Date | null
    createdAt: Date
    updatedAt: Date
    avatar: string | null
    gender: string | null
    birthday: string | null
    phoneNumber: string | null
    mustChangePassword: boolean
    emailVerified: boolean
    failedLoginAttempts: number
    loginLockedUntil: Date | null
    lastLoginAt: Date | null
    lastLoginIp: string | null
    shopId: string | null
    hubId: string | null
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    codFailCount?: boolean
    codBlockedUntil?: boolean
    codBlockReason?: boolean
    lastCodFailAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    avatar?: boolean
    gender?: boolean
    birthday?: boolean
    phoneNumber?: boolean
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: boolean
    loginLockedUntil?: boolean
    lastLoginAt?: boolean
    lastLoginIp?: boolean
    shopId?: boolean
    hubId?: boolean
    shop?: boolean | User$shopArgs<ExtArgs>
    ownedShop?: boolean | User$ownedShopArgs<ExtArgs>
    follows?: boolean | User$followsArgs<ExtArgs>
    addresses?: boolean | User$addressesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    codFailCount?: boolean
    codBlockedUntil?: boolean
    codBlockReason?: boolean
    lastCodFailAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    avatar?: boolean
    gender?: boolean
    birthday?: boolean
    phoneNumber?: boolean
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: boolean
    loginLockedUntil?: boolean
    lastLoginAt?: boolean
    lastLoginIp?: boolean
    shopId?: boolean
    hubId?: boolean
    shop?: boolean | User$shopArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    password?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    codFailCount?: boolean
    codBlockedUntil?: boolean
    codBlockReason?: boolean
    lastCodFailAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    avatar?: boolean
    gender?: boolean
    birthday?: boolean
    phoneNumber?: boolean
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: boolean
    loginLockedUntil?: boolean
    lastLoginAt?: boolean
    lastLoginIp?: boolean
    shopId?: boolean
    hubId?: boolean
    shop?: boolean | User$shopArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectScalar = {
    id?: boolean
    email?: boolean
    password?: boolean
    name?: boolean
    role?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    codFailCount?: boolean
    codBlockedUntil?: boolean
    codBlockReason?: boolean
    lastCodFailAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    avatar?: boolean
    gender?: boolean
    birthday?: boolean
    phoneNumber?: boolean
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: boolean
    loginLockedUntil?: boolean
    lastLoginAt?: boolean
    lastLoginIp?: boolean
    shopId?: boolean
    hubId?: boolean
  }

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "email" | "password" | "name" | "role" | "status" | "blockedUntil" | "blockReason" | "codFailCount" | "codBlockedUntil" | "codBlockReason" | "lastCodFailAt" | "createdAt" | "updatedAt" | "avatar" | "gender" | "birthday" | "phoneNumber" | "mustChangePassword" | "emailVerified" | "failedLoginAttempts" | "loginLockedUntil" | "lastLoginAt" | "lastLoginIp" | "shopId" | "hubId", ExtArgs["result"]["user"]>
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | User$shopArgs<ExtArgs>
    ownedShop?: boolean | User$ownedShopArgs<ExtArgs>
    follows?: boolean | User$followsArgs<ExtArgs>
    addresses?: boolean | User$addressesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type UserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | User$shopArgs<ExtArgs>
  }
  export type UserIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | User$shopArgs<ExtArgs>
  }

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs> | null
      ownedShop: Prisma.$ShopPayload<ExtArgs> | null
      follows: Prisma.$ShopFollowPayload<ExtArgs>[]
      addresses: Prisma.$UserAddressPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      email: string
      password: string
      name: string
      role: string
      status: string
      blockedUntil: Date | null
      blockReason: string | null
      codFailCount: number
      codBlockedUntil: Date | null
      codBlockReason: string | null
      lastCodFailAt: Date | null
      createdAt: Date
      updatedAt: Date
      avatar: string | null
      gender: string | null
      birthday: string | null
      phoneNumber: string | null
      mustChangePassword: boolean
      emailVerified: boolean
      failedLoginAttempts: number
      loginLockedUntil: Date | null
      lastLoginAt: Date | null
      lastLoginIp: string | null
      shopId: string | null
      hubId: string | null
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {UserUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Users and only return the `id`
     * const userWithIdOnly = await prisma.user.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(args: SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends User$shopArgs<ExtArgs> = {}>(args?: Subset<T, User$shopArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    ownedShop<T extends User$ownedShopArgs<ExtArgs> = {}>(args?: Subset<T, User$ownedShopArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    follows<T extends User$followsArgs<ExtArgs> = {}>(args?: Subset<T, User$followsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    addresses<T extends User$addressesArgs<ExtArgs> = {}>(args?: Subset<T, User$addressesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'String'>
    readonly email: FieldRef<"User", 'String'>
    readonly password: FieldRef<"User", 'String'>
    readonly name: FieldRef<"User", 'String'>
    readonly role: FieldRef<"User", 'String'>
    readonly status: FieldRef<"User", 'String'>
    readonly blockedUntil: FieldRef<"User", 'DateTime'>
    readonly blockReason: FieldRef<"User", 'String'>
    readonly codFailCount: FieldRef<"User", 'Int'>
    readonly codBlockedUntil: FieldRef<"User", 'DateTime'>
    readonly codBlockReason: FieldRef<"User", 'String'>
    readonly lastCodFailAt: FieldRef<"User", 'DateTime'>
    readonly createdAt: FieldRef<"User", 'DateTime'>
    readonly updatedAt: FieldRef<"User", 'DateTime'>
    readonly avatar: FieldRef<"User", 'String'>
    readonly gender: FieldRef<"User", 'String'>
    readonly birthday: FieldRef<"User", 'String'>
    readonly phoneNumber: FieldRef<"User", 'String'>
    readonly mustChangePassword: FieldRef<"User", 'Boolean'>
    readonly emailVerified: FieldRef<"User", 'Boolean'>
    readonly failedLoginAttempts: FieldRef<"User", 'Int'>
    readonly loginLockedUntil: FieldRef<"User", 'DateTime'>
    readonly lastLoginAt: FieldRef<"User", 'DateTime'>
    readonly lastLoginIp: FieldRef<"User", 'String'>
    readonly shopId: FieldRef<"User", 'String'>
    readonly hubId: FieldRef<"User", 'String'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User updateManyAndReturn
   */
  export type UserUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to delete.
     */
    limit?: number
  }

  /**
   * User.shop
   */
  export type User$shopArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    where?: ShopWhereInput
  }

  /**
   * User.ownedShop
   */
  export type User$ownedShopArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    where?: ShopWhereInput
  }

  /**
   * User.follows
   */
  export type User$followsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    where?: ShopFollowWhereInput
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    cursor?: ShopFollowWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ShopFollowScalarFieldEnum | ShopFollowScalarFieldEnum[]
  }

  /**
   * User.addresses
   */
  export type User$addressesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    where?: UserAddressWhereInput
    orderBy?: UserAddressOrderByWithRelationInput | UserAddressOrderByWithRelationInput[]
    cursor?: UserAddressWhereUniqueInput
    take?: number
    skip?: number
    distinct?: UserAddressScalarFieldEnum | UserAddressScalarFieldEnum[]
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model Shop
   */

  export type AggregateShop = {
    _count: ShopCountAggregateOutputType | null
    _avg: ShopAvgAggregateOutputType | null
    _sum: ShopSumAggregateOutputType | null
    _min: ShopMinAggregateOutputType | null
    _max: ShopMaxAggregateOutputType | null
  }

  export type ShopAvgAggregateOutputType = {
    responseRate: number | null
    penaltyPoints: number | null
    lateDispatchCount: number | null
    sellerCancelCount: number | null
    lostDisputeCount: number | null
  }

  export type ShopSumAggregateOutputType = {
    responseRate: number | null
    penaltyPoints: number | null
    lateDispatchCount: number | null
    sellerCancelCount: number | null
    lostDisputeCount: number | null
  }

  export type ShopMinAggregateOutputType = {
    id: string | null
    name: string | null
    logo: string | null
    description: string | null
    ownerId: string | null
    responseRate: number | null
    responseTime: string | null
    status: string | null
    blockedUntil: Date | null
    blockReason: string | null
    penaltyPoints: number | null
    lateDispatchCount: number | null
    sellerCancelCount: number | null
    lostDisputeCount: number | null
    penaltyTier: string | null
    flashSaleBlockedUntil: Date | null
    lastPenaltyAt: Date | null
    email: string | null
    phoneNumber: string | null
    pickupAddress: string | null
    shippingSettings: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopMaxAggregateOutputType = {
    id: string | null
    name: string | null
    logo: string | null
    description: string | null
    ownerId: string | null
    responseRate: number | null
    responseTime: string | null
    status: string | null
    blockedUntil: Date | null
    blockReason: string | null
    penaltyPoints: number | null
    lateDispatchCount: number | null
    sellerCancelCount: number | null
    lostDisputeCount: number | null
    penaltyTier: string | null
    flashSaleBlockedUntil: Date | null
    lastPenaltyAt: Date | null
    email: string | null
    phoneNumber: string | null
    pickupAddress: string | null
    shippingSettings: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopCountAggregateOutputType = {
    id: number
    name: number
    logo: number
    description: number
    ownerId: number
    responseRate: number
    responseTime: number
    status: number
    blockedUntil: number
    blockReason: number
    penaltyPoints: number
    lateDispatchCount: number
    sellerCancelCount: number
    lostDisputeCount: number
    penaltyTier: number
    flashSaleBlockedUntil: number
    lastPenaltyAt: number
    email: number
    phoneNumber: number
    pickupAddress: number
    shippingSettings: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ShopAvgAggregateInputType = {
    responseRate?: true
    penaltyPoints?: true
    lateDispatchCount?: true
    sellerCancelCount?: true
    lostDisputeCount?: true
  }

  export type ShopSumAggregateInputType = {
    responseRate?: true
    penaltyPoints?: true
    lateDispatchCount?: true
    sellerCancelCount?: true
    lostDisputeCount?: true
  }

  export type ShopMinAggregateInputType = {
    id?: true
    name?: true
    logo?: true
    description?: true
    ownerId?: true
    responseRate?: true
    responseTime?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    penaltyPoints?: true
    lateDispatchCount?: true
    sellerCancelCount?: true
    lostDisputeCount?: true
    penaltyTier?: true
    flashSaleBlockedUntil?: true
    lastPenaltyAt?: true
    email?: true
    phoneNumber?: true
    pickupAddress?: true
    shippingSettings?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopMaxAggregateInputType = {
    id?: true
    name?: true
    logo?: true
    description?: true
    ownerId?: true
    responseRate?: true
    responseTime?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    penaltyPoints?: true
    lateDispatchCount?: true
    sellerCancelCount?: true
    lostDisputeCount?: true
    penaltyTier?: true
    flashSaleBlockedUntil?: true
    lastPenaltyAt?: true
    email?: true
    phoneNumber?: true
    pickupAddress?: true
    shippingSettings?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopCountAggregateInputType = {
    id?: true
    name?: true
    logo?: true
    description?: true
    ownerId?: true
    responseRate?: true
    responseTime?: true
    status?: true
    blockedUntil?: true
    blockReason?: true
    penaltyPoints?: true
    lateDispatchCount?: true
    sellerCancelCount?: true
    lostDisputeCount?: true
    penaltyTier?: true
    flashSaleBlockedUntil?: true
    lastPenaltyAt?: true
    email?: true
    phoneNumber?: true
    pickupAddress?: true
    shippingSettings?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ShopAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Shop to aggregate.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Shops
    **/
    _count?: true | ShopCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ShopAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ShopSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopMaxAggregateInputType
  }

  export type GetShopAggregateType<T extends ShopAggregateArgs> = {
        [P in keyof T & keyof AggregateShop]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShop[P]>
      : GetScalarType<T[P], AggregateShop[P]>
  }




  export type ShopGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopWhereInput
    orderBy?: ShopOrderByWithAggregationInput | ShopOrderByWithAggregationInput[]
    by: ShopScalarFieldEnum[] | ShopScalarFieldEnum
    having?: ShopScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopCountAggregateInputType | true
    _avg?: ShopAvgAggregateInputType
    _sum?: ShopSumAggregateInputType
    _min?: ShopMinAggregateInputType
    _max?: ShopMaxAggregateInputType
  }

  export type ShopGroupByOutputType = {
    id: string
    name: string
    logo: string | null
    description: string | null
    ownerId: string
    responseRate: number
    responseTime: string
    status: string
    blockedUntil: Date | null
    blockReason: string | null
    penaltyPoints: number
    lateDispatchCount: number
    sellerCancelCount: number
    lostDisputeCount: number
    penaltyTier: string
    flashSaleBlockedUntil: Date | null
    lastPenaltyAt: Date | null
    email: string | null
    phoneNumber: string | null
    pickupAddress: string | null
    shippingSettings: string | null
    createdAt: Date
    updatedAt: Date
    _count: ShopCountAggregateOutputType | null
    _avg: ShopAvgAggregateOutputType | null
    _sum: ShopSumAggregateOutputType | null
    _min: ShopMinAggregateOutputType | null
    _max: ShopMaxAggregateOutputType | null
  }

  type GetShopGroupByPayload<T extends ShopGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopGroupByOutputType[P]>
            : GetScalarType<T[P], ShopGroupByOutputType[P]>
        }
      >
    >


  export type ShopSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    logo?: boolean
    description?: boolean
    ownerId?: boolean
    responseRate?: boolean
    responseTime?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    penaltyPoints?: boolean
    lateDispatchCount?: boolean
    sellerCancelCount?: boolean
    lostDisputeCount?: boolean
    penaltyTier?: boolean
    flashSaleBlockedUntil?: boolean
    lastPenaltyAt?: boolean
    email?: boolean
    phoneNumber?: boolean
    pickupAddress?: boolean
    shippingSettings?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    owner?: boolean | UserDefaultArgs<ExtArgs>
    staff?: boolean | Shop$staffArgs<ExtArgs>
    followers?: boolean | Shop$followersArgs<ExtArgs>
    updateRequests?: boolean | Shop$updateRequestsArgs<ExtArgs>
    penaltyRecords?: boolean | Shop$penaltyRecordsArgs<ExtArgs>
    _count?: boolean | ShopCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    logo?: boolean
    description?: boolean
    ownerId?: boolean
    responseRate?: boolean
    responseTime?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    penaltyPoints?: boolean
    lateDispatchCount?: boolean
    sellerCancelCount?: boolean
    lostDisputeCount?: boolean
    penaltyTier?: boolean
    flashSaleBlockedUntil?: boolean
    lastPenaltyAt?: boolean
    email?: boolean
    phoneNumber?: boolean
    pickupAddress?: boolean
    shippingSettings?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    owner?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    logo?: boolean
    description?: boolean
    ownerId?: boolean
    responseRate?: boolean
    responseTime?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    penaltyPoints?: boolean
    lateDispatchCount?: boolean
    sellerCancelCount?: boolean
    lostDisputeCount?: boolean
    penaltyTier?: boolean
    flashSaleBlockedUntil?: boolean
    lastPenaltyAt?: boolean
    email?: boolean
    phoneNumber?: boolean
    pickupAddress?: boolean
    shippingSettings?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    owner?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shop"]>

  export type ShopSelectScalar = {
    id?: boolean
    name?: boolean
    logo?: boolean
    description?: boolean
    ownerId?: boolean
    responseRate?: boolean
    responseTime?: boolean
    status?: boolean
    blockedUntil?: boolean
    blockReason?: boolean
    penaltyPoints?: boolean
    lateDispatchCount?: boolean
    sellerCancelCount?: boolean
    lostDisputeCount?: boolean
    penaltyTier?: boolean
    flashSaleBlockedUntil?: boolean
    lastPenaltyAt?: boolean
    email?: boolean
    phoneNumber?: boolean
    pickupAddress?: boolean
    shippingSettings?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ShopOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "name" | "logo" | "description" | "ownerId" | "responseRate" | "responseTime" | "status" | "blockedUntil" | "blockReason" | "penaltyPoints" | "lateDispatchCount" | "sellerCancelCount" | "lostDisputeCount" | "penaltyTier" | "flashSaleBlockedUntil" | "lastPenaltyAt" | "email" | "phoneNumber" | "pickupAddress" | "shippingSettings" | "createdAt" | "updatedAt", ExtArgs["result"]["shop"]>
  export type ShopInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    owner?: boolean | UserDefaultArgs<ExtArgs>
    staff?: boolean | Shop$staffArgs<ExtArgs>
    followers?: boolean | Shop$followersArgs<ExtArgs>
    updateRequests?: boolean | Shop$updateRequestsArgs<ExtArgs>
    penaltyRecords?: boolean | Shop$penaltyRecordsArgs<ExtArgs>
    _count?: boolean | ShopCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type ShopIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    owner?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type ShopIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    owner?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $ShopPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Shop"
    objects: {
      owner: Prisma.$UserPayload<ExtArgs>
      staff: Prisma.$UserPayload<ExtArgs>[]
      followers: Prisma.$ShopFollowPayload<ExtArgs>[]
      updateRequests: Prisma.$ShopUpdateRequestPayload<ExtArgs>[]
      penaltyRecords: Prisma.$ShopPenaltyRecordPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      logo: string | null
      description: string | null
      ownerId: string
      responseRate: number
      responseTime: string
      status: string
      blockedUntil: Date | null
      blockReason: string | null
      penaltyPoints: number
      lateDispatchCount: number
      sellerCancelCount: number
      lostDisputeCount: number
      penaltyTier: string
      flashSaleBlockedUntil: Date | null
      lastPenaltyAt: Date | null
      email: string | null
      phoneNumber: string | null
      pickupAddress: string | null
      shippingSettings: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["shop"]>
    composites: {}
  }

  type ShopGetPayload<S extends boolean | null | undefined | ShopDefaultArgs> = $Result.GetResult<Prisma.$ShopPayload, S>

  type ShopCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopCountAggregateInputType | true
    }

  export interface ShopDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Shop'], meta: { name: 'Shop' } }
    /**
     * Find zero or one Shop that matches the filter.
     * @param {ShopFindUniqueArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopFindUniqueArgs>(args: SelectSubset<T, ShopFindUniqueArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Shop that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopFindUniqueOrThrowArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Shop that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindFirstArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopFindFirstArgs>(args?: SelectSubset<T, ShopFindFirstArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Shop that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindFirstOrThrowArgs} args - Arguments to find a Shop
     * @example
     * // Get one Shop
     * const shop = await prisma.shop.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Shops that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Shops
     * const shops = await prisma.shop.findMany()
     * 
     * // Get first 10 Shops
     * const shops = await prisma.shop.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopWithIdOnly = await prisma.shop.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopFindManyArgs>(args?: SelectSubset<T, ShopFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Shop.
     * @param {ShopCreateArgs} args - Arguments to create a Shop.
     * @example
     * // Create one Shop
     * const Shop = await prisma.shop.create({
     *   data: {
     *     // ... data to create a Shop
     *   }
     * })
     * 
     */
    create<T extends ShopCreateArgs>(args: SelectSubset<T, ShopCreateArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Shops.
     * @param {ShopCreateManyArgs} args - Arguments to create many Shops.
     * @example
     * // Create many Shops
     * const shop = await prisma.shop.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopCreateManyArgs>(args?: SelectSubset<T, ShopCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Shops and returns the data saved in the database.
     * @param {ShopCreateManyAndReturnArgs} args - Arguments to create many Shops.
     * @example
     * // Create many Shops
     * const shop = await prisma.shop.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Shops and only return the `id`
     * const shopWithIdOnly = await prisma.shop.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Shop.
     * @param {ShopDeleteArgs} args - Arguments to delete one Shop.
     * @example
     * // Delete one Shop
     * const Shop = await prisma.shop.delete({
     *   where: {
     *     // ... filter to delete one Shop
     *   }
     * })
     * 
     */
    delete<T extends ShopDeleteArgs>(args: SelectSubset<T, ShopDeleteArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Shop.
     * @param {ShopUpdateArgs} args - Arguments to update one Shop.
     * @example
     * // Update one Shop
     * const shop = await prisma.shop.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopUpdateArgs>(args: SelectSubset<T, ShopUpdateArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Shops.
     * @param {ShopDeleteManyArgs} args - Arguments to filter Shops to delete.
     * @example
     * // Delete a few Shops
     * const { count } = await prisma.shop.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopDeleteManyArgs>(args?: SelectSubset<T, ShopDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Shops.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Shops
     * const shop = await prisma.shop.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopUpdateManyArgs>(args: SelectSubset<T, ShopUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Shops and returns the data updated in the database.
     * @param {ShopUpdateManyAndReturnArgs} args - Arguments to update many Shops.
     * @example
     * // Update many Shops
     * const shop = await prisma.shop.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Shops and only return the `id`
     * const shopWithIdOnly = await prisma.shop.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Shop.
     * @param {ShopUpsertArgs} args - Arguments to update or create a Shop.
     * @example
     * // Update or create a Shop
     * const shop = await prisma.shop.upsert({
     *   create: {
     *     // ... data to create a Shop
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Shop we want to update
     *   }
     * })
     */
    upsert<T extends ShopUpsertArgs>(args: SelectSubset<T, ShopUpsertArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Shops.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopCountArgs} args - Arguments to filter Shops to count.
     * @example
     * // Count the number of Shops
     * const count = await prisma.shop.count({
     *   where: {
     *     // ... the filter for the Shops we want to count
     *   }
     * })
    **/
    count<T extends ShopCountArgs>(
      args?: Subset<T, ShopCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Shop.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopAggregateArgs>(args: Subset<T, ShopAggregateArgs>): Prisma.PrismaPromise<GetShopAggregateType<T>>

    /**
     * Group by Shop.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopGroupByArgs['orderBy'] }
        : { orderBy?: ShopGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Shop model
   */
  readonly fields: ShopFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Shop.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    owner<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    staff<T extends Shop$staffArgs<ExtArgs> = {}>(args?: Subset<T, Shop$staffArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    followers<T extends Shop$followersArgs<ExtArgs> = {}>(args?: Subset<T, Shop$followersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    updateRequests<T extends Shop$updateRequestsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$updateRequestsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    penaltyRecords<T extends Shop$penaltyRecordsArgs<ExtArgs> = {}>(args?: Subset<T, Shop$penaltyRecordsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Shop model
   */
  interface ShopFieldRefs {
    readonly id: FieldRef<"Shop", 'String'>
    readonly name: FieldRef<"Shop", 'String'>
    readonly logo: FieldRef<"Shop", 'String'>
    readonly description: FieldRef<"Shop", 'String'>
    readonly ownerId: FieldRef<"Shop", 'String'>
    readonly responseRate: FieldRef<"Shop", 'Int'>
    readonly responseTime: FieldRef<"Shop", 'String'>
    readonly status: FieldRef<"Shop", 'String'>
    readonly blockedUntil: FieldRef<"Shop", 'DateTime'>
    readonly blockReason: FieldRef<"Shop", 'String'>
    readonly penaltyPoints: FieldRef<"Shop", 'Int'>
    readonly lateDispatchCount: FieldRef<"Shop", 'Int'>
    readonly sellerCancelCount: FieldRef<"Shop", 'Int'>
    readonly lostDisputeCount: FieldRef<"Shop", 'Int'>
    readonly penaltyTier: FieldRef<"Shop", 'String'>
    readonly flashSaleBlockedUntil: FieldRef<"Shop", 'DateTime'>
    readonly lastPenaltyAt: FieldRef<"Shop", 'DateTime'>
    readonly email: FieldRef<"Shop", 'String'>
    readonly phoneNumber: FieldRef<"Shop", 'String'>
    readonly pickupAddress: FieldRef<"Shop", 'String'>
    readonly shippingSettings: FieldRef<"Shop", 'String'>
    readonly createdAt: FieldRef<"Shop", 'DateTime'>
    readonly updatedAt: FieldRef<"Shop", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Shop findUnique
   */
  export type ShopFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop findUniqueOrThrow
   */
  export type ShopFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop findFirst
   */
  export type ShopFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Shops.
     */
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop findFirstOrThrow
   */
  export type ShopFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shop to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Shops.
     */
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop findMany
   */
  export type ShopFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter, which Shops to fetch.
     */
    where?: ShopWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Shops to fetch.
     */
    orderBy?: ShopOrderByWithRelationInput | ShopOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Shops.
     */
    cursor?: ShopWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Shops from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Shops.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Shops.
     */
    distinct?: ShopScalarFieldEnum | ShopScalarFieldEnum[]
  }

  /**
   * Shop create
   */
  export type ShopCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The data needed to create a Shop.
     */
    data: XOR<ShopCreateInput, ShopUncheckedCreateInput>
  }

  /**
   * Shop createMany
   */
  export type ShopCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Shops.
     */
    data: ShopCreateManyInput | ShopCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Shop createManyAndReturn
   */
  export type ShopCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * The data used to create many Shops.
     */
    data: ShopCreateManyInput | ShopCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Shop update
   */
  export type ShopUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The data needed to update a Shop.
     */
    data: XOR<ShopUpdateInput, ShopUncheckedUpdateInput>
    /**
     * Choose, which Shop to update.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop updateMany
   */
  export type ShopUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Shops.
     */
    data: XOR<ShopUpdateManyMutationInput, ShopUncheckedUpdateManyInput>
    /**
     * Filter which Shops to update
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to update.
     */
    limit?: number
  }

  /**
   * Shop updateManyAndReturn
   */
  export type ShopUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * The data used to update Shops.
     */
    data: XOR<ShopUpdateManyMutationInput, ShopUncheckedUpdateManyInput>
    /**
     * Filter which Shops to update
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Shop upsert
   */
  export type ShopUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * The filter to search for the Shop to update in case it exists.
     */
    where: ShopWhereUniqueInput
    /**
     * In case the Shop found by the `where` argument doesn't exist, create a new Shop with this data.
     */
    create: XOR<ShopCreateInput, ShopUncheckedCreateInput>
    /**
     * In case the Shop was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopUpdateInput, ShopUncheckedUpdateInput>
  }

  /**
   * Shop delete
   */
  export type ShopDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
    /**
     * Filter which Shop to delete.
     */
    where: ShopWhereUniqueInput
  }

  /**
   * Shop deleteMany
   */
  export type ShopDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Shops to delete
     */
    where?: ShopWhereInput
    /**
     * Limit how many Shops to delete.
     */
    limit?: number
  }

  /**
   * Shop.staff
   */
  export type Shop$staffArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    cursor?: UserWhereUniqueInput
    take?: number
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * Shop.followers
   */
  export type Shop$followersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    where?: ShopFollowWhereInput
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    cursor?: ShopFollowWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ShopFollowScalarFieldEnum | ShopFollowScalarFieldEnum[]
  }

  /**
   * Shop.updateRequests
   */
  export type Shop$updateRequestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    where?: ShopUpdateRequestWhereInput
    orderBy?: ShopUpdateRequestOrderByWithRelationInput | ShopUpdateRequestOrderByWithRelationInput[]
    cursor?: ShopUpdateRequestWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ShopUpdateRequestScalarFieldEnum | ShopUpdateRequestScalarFieldEnum[]
  }

  /**
   * Shop.penaltyRecords
   */
  export type Shop$penaltyRecordsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    where?: ShopPenaltyRecordWhereInput
    orderBy?: ShopPenaltyRecordOrderByWithRelationInput | ShopPenaltyRecordOrderByWithRelationInput[]
    cursor?: ShopPenaltyRecordWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ShopPenaltyRecordScalarFieldEnum | ShopPenaltyRecordScalarFieldEnum[]
  }

  /**
   * Shop without action
   */
  export type ShopDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Shop
     */
    select?: ShopSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Shop
     */
    omit?: ShopOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopInclude<ExtArgs> | null
  }


  /**
   * Model ShopPenaltyRecord
   */

  export type AggregateShopPenaltyRecord = {
    _count: ShopPenaltyRecordCountAggregateOutputType | null
    _avg: ShopPenaltyRecordAvgAggregateOutputType | null
    _sum: ShopPenaltyRecordSumAggregateOutputType | null
    _min: ShopPenaltyRecordMinAggregateOutputType | null
    _max: ShopPenaltyRecordMaxAggregateOutputType | null
  }

  export type ShopPenaltyRecordAvgAggregateOutputType = {
    points: number | null
  }

  export type ShopPenaltyRecordSumAggregateOutputType = {
    points: number | null
  }

  export type ShopPenaltyRecordMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    points: number | null
    reasonType: string | null
    orderId: string | null
    description: string | null
    actor: string | null
    createdAt: Date | null
  }

  export type ShopPenaltyRecordMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    points: number | null
    reasonType: string | null
    orderId: string | null
    description: string | null
    actor: string | null
    createdAt: Date | null
  }

  export type ShopPenaltyRecordCountAggregateOutputType = {
    id: number
    shopId: number
    points: number
    reasonType: number
    orderId: number
    description: number
    actor: number
    createdAt: number
    _all: number
  }


  export type ShopPenaltyRecordAvgAggregateInputType = {
    points?: true
  }

  export type ShopPenaltyRecordSumAggregateInputType = {
    points?: true
  }

  export type ShopPenaltyRecordMinAggregateInputType = {
    id?: true
    shopId?: true
    points?: true
    reasonType?: true
    orderId?: true
    description?: true
    actor?: true
    createdAt?: true
  }

  export type ShopPenaltyRecordMaxAggregateInputType = {
    id?: true
    shopId?: true
    points?: true
    reasonType?: true
    orderId?: true
    description?: true
    actor?: true
    createdAt?: true
  }

  export type ShopPenaltyRecordCountAggregateInputType = {
    id?: true
    shopId?: true
    points?: true
    reasonType?: true
    orderId?: true
    description?: true
    actor?: true
    createdAt?: true
    _all?: true
  }

  export type ShopPenaltyRecordAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopPenaltyRecord to aggregate.
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopPenaltyRecords to fetch.
     */
    orderBy?: ShopPenaltyRecordOrderByWithRelationInput | ShopPenaltyRecordOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopPenaltyRecordWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopPenaltyRecords from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopPenaltyRecords.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ShopPenaltyRecords
    **/
    _count?: true | ShopPenaltyRecordCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ShopPenaltyRecordAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ShopPenaltyRecordSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopPenaltyRecordMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopPenaltyRecordMaxAggregateInputType
  }

  export type GetShopPenaltyRecordAggregateType<T extends ShopPenaltyRecordAggregateArgs> = {
        [P in keyof T & keyof AggregateShopPenaltyRecord]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShopPenaltyRecord[P]>
      : GetScalarType<T[P], AggregateShopPenaltyRecord[P]>
  }




  export type ShopPenaltyRecordGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopPenaltyRecordWhereInput
    orderBy?: ShopPenaltyRecordOrderByWithAggregationInput | ShopPenaltyRecordOrderByWithAggregationInput[]
    by: ShopPenaltyRecordScalarFieldEnum[] | ShopPenaltyRecordScalarFieldEnum
    having?: ShopPenaltyRecordScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopPenaltyRecordCountAggregateInputType | true
    _avg?: ShopPenaltyRecordAvgAggregateInputType
    _sum?: ShopPenaltyRecordSumAggregateInputType
    _min?: ShopPenaltyRecordMinAggregateInputType
    _max?: ShopPenaltyRecordMaxAggregateInputType
  }

  export type ShopPenaltyRecordGroupByOutputType = {
    id: string
    shopId: string
    points: number
    reasonType: string
    orderId: string | null
    description: string
    actor: string
    createdAt: Date
    _count: ShopPenaltyRecordCountAggregateOutputType | null
    _avg: ShopPenaltyRecordAvgAggregateOutputType | null
    _sum: ShopPenaltyRecordSumAggregateOutputType | null
    _min: ShopPenaltyRecordMinAggregateOutputType | null
    _max: ShopPenaltyRecordMaxAggregateOutputType | null
  }

  type GetShopPenaltyRecordGroupByPayload<T extends ShopPenaltyRecordGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopPenaltyRecordGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopPenaltyRecordGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopPenaltyRecordGroupByOutputType[P]>
            : GetScalarType<T[P], ShopPenaltyRecordGroupByOutputType[P]>
        }
      >
    >


  export type ShopPenaltyRecordSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    points?: boolean
    reasonType?: boolean
    orderId?: boolean
    description?: boolean
    actor?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopPenaltyRecord"]>

  export type ShopPenaltyRecordSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    points?: boolean
    reasonType?: boolean
    orderId?: boolean
    description?: boolean
    actor?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopPenaltyRecord"]>

  export type ShopPenaltyRecordSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    points?: boolean
    reasonType?: boolean
    orderId?: boolean
    description?: boolean
    actor?: boolean
    createdAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopPenaltyRecord"]>

  export type ShopPenaltyRecordSelectScalar = {
    id?: boolean
    shopId?: boolean
    points?: boolean
    reasonType?: boolean
    orderId?: boolean
    description?: boolean
    actor?: boolean
    createdAt?: boolean
  }

  export type ShopPenaltyRecordOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "points" | "reasonType" | "orderId" | "description" | "actor" | "createdAt", ExtArgs["result"]["shopPenaltyRecord"]>
  export type ShopPenaltyRecordInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopPenaltyRecordIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopPenaltyRecordIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ShopPenaltyRecordPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ShopPenaltyRecord"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      points: number
      reasonType: string
      orderId: string | null
      description: string
      actor: string
      createdAt: Date
    }, ExtArgs["result"]["shopPenaltyRecord"]>
    composites: {}
  }

  type ShopPenaltyRecordGetPayload<S extends boolean | null | undefined | ShopPenaltyRecordDefaultArgs> = $Result.GetResult<Prisma.$ShopPenaltyRecordPayload, S>

  type ShopPenaltyRecordCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopPenaltyRecordFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopPenaltyRecordCountAggregateInputType | true
    }

  export interface ShopPenaltyRecordDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ShopPenaltyRecord'], meta: { name: 'ShopPenaltyRecord' } }
    /**
     * Find zero or one ShopPenaltyRecord that matches the filter.
     * @param {ShopPenaltyRecordFindUniqueArgs} args - Arguments to find a ShopPenaltyRecord
     * @example
     * // Get one ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopPenaltyRecordFindUniqueArgs>(args: SelectSubset<T, ShopPenaltyRecordFindUniqueArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ShopPenaltyRecord that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopPenaltyRecordFindUniqueOrThrowArgs} args - Arguments to find a ShopPenaltyRecord
     * @example
     * // Get one ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopPenaltyRecordFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopPenaltyRecordFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopPenaltyRecord that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordFindFirstArgs} args - Arguments to find a ShopPenaltyRecord
     * @example
     * // Get one ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopPenaltyRecordFindFirstArgs>(args?: SelectSubset<T, ShopPenaltyRecordFindFirstArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopPenaltyRecord that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordFindFirstOrThrowArgs} args - Arguments to find a ShopPenaltyRecord
     * @example
     * // Get one ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopPenaltyRecordFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopPenaltyRecordFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ShopPenaltyRecords that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ShopPenaltyRecords
     * const shopPenaltyRecords = await prisma.shopPenaltyRecord.findMany()
     * 
     * // Get first 10 ShopPenaltyRecords
     * const shopPenaltyRecords = await prisma.shopPenaltyRecord.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopPenaltyRecordWithIdOnly = await prisma.shopPenaltyRecord.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopPenaltyRecordFindManyArgs>(args?: SelectSubset<T, ShopPenaltyRecordFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ShopPenaltyRecord.
     * @param {ShopPenaltyRecordCreateArgs} args - Arguments to create a ShopPenaltyRecord.
     * @example
     * // Create one ShopPenaltyRecord
     * const ShopPenaltyRecord = await prisma.shopPenaltyRecord.create({
     *   data: {
     *     // ... data to create a ShopPenaltyRecord
     *   }
     * })
     * 
     */
    create<T extends ShopPenaltyRecordCreateArgs>(args: SelectSubset<T, ShopPenaltyRecordCreateArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ShopPenaltyRecords.
     * @param {ShopPenaltyRecordCreateManyArgs} args - Arguments to create many ShopPenaltyRecords.
     * @example
     * // Create many ShopPenaltyRecords
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopPenaltyRecordCreateManyArgs>(args?: SelectSubset<T, ShopPenaltyRecordCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ShopPenaltyRecords and returns the data saved in the database.
     * @param {ShopPenaltyRecordCreateManyAndReturnArgs} args - Arguments to create many ShopPenaltyRecords.
     * @example
     * // Create many ShopPenaltyRecords
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ShopPenaltyRecords and only return the `id`
     * const shopPenaltyRecordWithIdOnly = await prisma.shopPenaltyRecord.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopPenaltyRecordCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopPenaltyRecordCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ShopPenaltyRecord.
     * @param {ShopPenaltyRecordDeleteArgs} args - Arguments to delete one ShopPenaltyRecord.
     * @example
     * // Delete one ShopPenaltyRecord
     * const ShopPenaltyRecord = await prisma.shopPenaltyRecord.delete({
     *   where: {
     *     // ... filter to delete one ShopPenaltyRecord
     *   }
     * })
     * 
     */
    delete<T extends ShopPenaltyRecordDeleteArgs>(args: SelectSubset<T, ShopPenaltyRecordDeleteArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ShopPenaltyRecord.
     * @param {ShopPenaltyRecordUpdateArgs} args - Arguments to update one ShopPenaltyRecord.
     * @example
     * // Update one ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopPenaltyRecordUpdateArgs>(args: SelectSubset<T, ShopPenaltyRecordUpdateArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ShopPenaltyRecords.
     * @param {ShopPenaltyRecordDeleteManyArgs} args - Arguments to filter ShopPenaltyRecords to delete.
     * @example
     * // Delete a few ShopPenaltyRecords
     * const { count } = await prisma.shopPenaltyRecord.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopPenaltyRecordDeleteManyArgs>(args?: SelectSubset<T, ShopPenaltyRecordDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopPenaltyRecords.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ShopPenaltyRecords
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopPenaltyRecordUpdateManyArgs>(args: SelectSubset<T, ShopPenaltyRecordUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopPenaltyRecords and returns the data updated in the database.
     * @param {ShopPenaltyRecordUpdateManyAndReturnArgs} args - Arguments to update many ShopPenaltyRecords.
     * @example
     * // Update many ShopPenaltyRecords
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ShopPenaltyRecords and only return the `id`
     * const shopPenaltyRecordWithIdOnly = await prisma.shopPenaltyRecord.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopPenaltyRecordUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopPenaltyRecordUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ShopPenaltyRecord.
     * @param {ShopPenaltyRecordUpsertArgs} args - Arguments to update or create a ShopPenaltyRecord.
     * @example
     * // Update or create a ShopPenaltyRecord
     * const shopPenaltyRecord = await prisma.shopPenaltyRecord.upsert({
     *   create: {
     *     // ... data to create a ShopPenaltyRecord
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ShopPenaltyRecord we want to update
     *   }
     * })
     */
    upsert<T extends ShopPenaltyRecordUpsertArgs>(args: SelectSubset<T, ShopPenaltyRecordUpsertArgs<ExtArgs>>): Prisma__ShopPenaltyRecordClient<$Result.GetResult<Prisma.$ShopPenaltyRecordPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ShopPenaltyRecords.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordCountArgs} args - Arguments to filter ShopPenaltyRecords to count.
     * @example
     * // Count the number of ShopPenaltyRecords
     * const count = await prisma.shopPenaltyRecord.count({
     *   where: {
     *     // ... the filter for the ShopPenaltyRecords we want to count
     *   }
     * })
    **/
    count<T extends ShopPenaltyRecordCountArgs>(
      args?: Subset<T, ShopPenaltyRecordCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopPenaltyRecordCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ShopPenaltyRecord.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopPenaltyRecordAggregateArgs>(args: Subset<T, ShopPenaltyRecordAggregateArgs>): Prisma.PrismaPromise<GetShopPenaltyRecordAggregateType<T>>

    /**
     * Group by ShopPenaltyRecord.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopPenaltyRecordGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopPenaltyRecordGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopPenaltyRecordGroupByArgs['orderBy'] }
        : { orderBy?: ShopPenaltyRecordGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopPenaltyRecordGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopPenaltyRecordGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ShopPenaltyRecord model
   */
  readonly fields: ShopPenaltyRecordFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ShopPenaltyRecord.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopPenaltyRecordClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ShopPenaltyRecord model
   */
  interface ShopPenaltyRecordFieldRefs {
    readonly id: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly shopId: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly points: FieldRef<"ShopPenaltyRecord", 'Int'>
    readonly reasonType: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly orderId: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly description: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly actor: FieldRef<"ShopPenaltyRecord", 'String'>
    readonly createdAt: FieldRef<"ShopPenaltyRecord", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ShopPenaltyRecord findUnique
   */
  export type ShopPenaltyRecordFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter, which ShopPenaltyRecord to fetch.
     */
    where: ShopPenaltyRecordWhereUniqueInput
  }

  /**
   * ShopPenaltyRecord findUniqueOrThrow
   */
  export type ShopPenaltyRecordFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter, which ShopPenaltyRecord to fetch.
     */
    where: ShopPenaltyRecordWhereUniqueInput
  }

  /**
   * ShopPenaltyRecord findFirst
   */
  export type ShopPenaltyRecordFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter, which ShopPenaltyRecord to fetch.
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopPenaltyRecords to fetch.
     */
    orderBy?: ShopPenaltyRecordOrderByWithRelationInput | ShopPenaltyRecordOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopPenaltyRecords.
     */
    cursor?: ShopPenaltyRecordWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopPenaltyRecords from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopPenaltyRecords.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopPenaltyRecords.
     */
    distinct?: ShopPenaltyRecordScalarFieldEnum | ShopPenaltyRecordScalarFieldEnum[]
  }

  /**
   * ShopPenaltyRecord findFirstOrThrow
   */
  export type ShopPenaltyRecordFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter, which ShopPenaltyRecord to fetch.
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopPenaltyRecords to fetch.
     */
    orderBy?: ShopPenaltyRecordOrderByWithRelationInput | ShopPenaltyRecordOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopPenaltyRecords.
     */
    cursor?: ShopPenaltyRecordWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopPenaltyRecords from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopPenaltyRecords.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopPenaltyRecords.
     */
    distinct?: ShopPenaltyRecordScalarFieldEnum | ShopPenaltyRecordScalarFieldEnum[]
  }

  /**
   * ShopPenaltyRecord findMany
   */
  export type ShopPenaltyRecordFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter, which ShopPenaltyRecords to fetch.
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopPenaltyRecords to fetch.
     */
    orderBy?: ShopPenaltyRecordOrderByWithRelationInput | ShopPenaltyRecordOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ShopPenaltyRecords.
     */
    cursor?: ShopPenaltyRecordWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopPenaltyRecords from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopPenaltyRecords.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopPenaltyRecords.
     */
    distinct?: ShopPenaltyRecordScalarFieldEnum | ShopPenaltyRecordScalarFieldEnum[]
  }

  /**
   * ShopPenaltyRecord create
   */
  export type ShopPenaltyRecordCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * The data needed to create a ShopPenaltyRecord.
     */
    data: XOR<ShopPenaltyRecordCreateInput, ShopPenaltyRecordUncheckedCreateInput>
  }

  /**
   * ShopPenaltyRecord createMany
   */
  export type ShopPenaltyRecordCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ShopPenaltyRecords.
     */
    data: ShopPenaltyRecordCreateManyInput | ShopPenaltyRecordCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ShopPenaltyRecord createManyAndReturn
   */
  export type ShopPenaltyRecordCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * The data used to create many ShopPenaltyRecords.
     */
    data: ShopPenaltyRecordCreateManyInput | ShopPenaltyRecordCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopPenaltyRecord update
   */
  export type ShopPenaltyRecordUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * The data needed to update a ShopPenaltyRecord.
     */
    data: XOR<ShopPenaltyRecordUpdateInput, ShopPenaltyRecordUncheckedUpdateInput>
    /**
     * Choose, which ShopPenaltyRecord to update.
     */
    where: ShopPenaltyRecordWhereUniqueInput
  }

  /**
   * ShopPenaltyRecord updateMany
   */
  export type ShopPenaltyRecordUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ShopPenaltyRecords.
     */
    data: XOR<ShopPenaltyRecordUpdateManyMutationInput, ShopPenaltyRecordUncheckedUpdateManyInput>
    /**
     * Filter which ShopPenaltyRecords to update
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * Limit how many ShopPenaltyRecords to update.
     */
    limit?: number
  }

  /**
   * ShopPenaltyRecord updateManyAndReturn
   */
  export type ShopPenaltyRecordUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * The data used to update ShopPenaltyRecords.
     */
    data: XOR<ShopPenaltyRecordUpdateManyMutationInput, ShopPenaltyRecordUncheckedUpdateManyInput>
    /**
     * Filter which ShopPenaltyRecords to update
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * Limit how many ShopPenaltyRecords to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopPenaltyRecord upsert
   */
  export type ShopPenaltyRecordUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * The filter to search for the ShopPenaltyRecord to update in case it exists.
     */
    where: ShopPenaltyRecordWhereUniqueInput
    /**
     * In case the ShopPenaltyRecord found by the `where` argument doesn't exist, create a new ShopPenaltyRecord with this data.
     */
    create: XOR<ShopPenaltyRecordCreateInput, ShopPenaltyRecordUncheckedCreateInput>
    /**
     * In case the ShopPenaltyRecord was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopPenaltyRecordUpdateInput, ShopPenaltyRecordUncheckedUpdateInput>
  }

  /**
   * ShopPenaltyRecord delete
   */
  export type ShopPenaltyRecordDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
    /**
     * Filter which ShopPenaltyRecord to delete.
     */
    where: ShopPenaltyRecordWhereUniqueInput
  }

  /**
   * ShopPenaltyRecord deleteMany
   */
  export type ShopPenaltyRecordDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopPenaltyRecords to delete
     */
    where?: ShopPenaltyRecordWhereInput
    /**
     * Limit how many ShopPenaltyRecords to delete.
     */
    limit?: number
  }

  /**
   * ShopPenaltyRecord without action
   */
  export type ShopPenaltyRecordDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopPenaltyRecord
     */
    select?: ShopPenaltyRecordSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopPenaltyRecord
     */
    omit?: ShopPenaltyRecordOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopPenaltyRecordInclude<ExtArgs> | null
  }


  /**
   * Model ShopFollow
   */

  export type AggregateShopFollow = {
    _count: ShopFollowCountAggregateOutputType | null
    _min: ShopFollowMinAggregateOutputType | null
    _max: ShopFollowMaxAggregateOutputType | null
  }

  export type ShopFollowMinAggregateOutputType = {
    id: string | null
    userId: string | null
    shopId: string | null
    createdAt: Date | null
  }

  export type ShopFollowMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    shopId: string | null
    createdAt: Date | null
  }

  export type ShopFollowCountAggregateOutputType = {
    id: number
    userId: number
    shopId: number
    createdAt: number
    _all: number
  }


  export type ShopFollowMinAggregateInputType = {
    id?: true
    userId?: true
    shopId?: true
    createdAt?: true
  }

  export type ShopFollowMaxAggregateInputType = {
    id?: true
    userId?: true
    shopId?: true
    createdAt?: true
  }

  export type ShopFollowCountAggregateInputType = {
    id?: true
    userId?: true
    shopId?: true
    createdAt?: true
    _all?: true
  }

  export type ShopFollowAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopFollow to aggregate.
     */
    where?: ShopFollowWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopFollows to fetch.
     */
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopFollowWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopFollows from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopFollows.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ShopFollows
    **/
    _count?: true | ShopFollowCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopFollowMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopFollowMaxAggregateInputType
  }

  export type GetShopFollowAggregateType<T extends ShopFollowAggregateArgs> = {
        [P in keyof T & keyof AggregateShopFollow]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShopFollow[P]>
      : GetScalarType<T[P], AggregateShopFollow[P]>
  }




  export type ShopFollowGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopFollowWhereInput
    orderBy?: ShopFollowOrderByWithAggregationInput | ShopFollowOrderByWithAggregationInput[]
    by: ShopFollowScalarFieldEnum[] | ShopFollowScalarFieldEnum
    having?: ShopFollowScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopFollowCountAggregateInputType | true
    _min?: ShopFollowMinAggregateInputType
    _max?: ShopFollowMaxAggregateInputType
  }

  export type ShopFollowGroupByOutputType = {
    id: string
    userId: string
    shopId: string
    createdAt: Date
    _count: ShopFollowCountAggregateOutputType | null
    _min: ShopFollowMinAggregateOutputType | null
    _max: ShopFollowMaxAggregateOutputType | null
  }

  type GetShopFollowGroupByPayload<T extends ShopFollowGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopFollowGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopFollowGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopFollowGroupByOutputType[P]>
            : GetScalarType<T[P], ShopFollowGroupByOutputType[P]>
        }
      >
    >


  export type ShopFollowSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    shopId?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopFollow"]>

  export type ShopFollowSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    shopId?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopFollow"]>

  export type ShopFollowSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    shopId?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopFollow"]>

  export type ShopFollowSelectScalar = {
    id?: boolean
    userId?: boolean
    shopId?: boolean
    createdAt?: boolean
  }

  export type ShopFollowOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "shopId" | "createdAt", ExtArgs["result"]["shopFollow"]>
  export type ShopFollowInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopFollowIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopFollowIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ShopFollowPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ShopFollow"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      shopId: string
      createdAt: Date
    }, ExtArgs["result"]["shopFollow"]>
    composites: {}
  }

  type ShopFollowGetPayload<S extends boolean | null | undefined | ShopFollowDefaultArgs> = $Result.GetResult<Prisma.$ShopFollowPayload, S>

  type ShopFollowCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopFollowFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopFollowCountAggregateInputType | true
    }

  export interface ShopFollowDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ShopFollow'], meta: { name: 'ShopFollow' } }
    /**
     * Find zero or one ShopFollow that matches the filter.
     * @param {ShopFollowFindUniqueArgs} args - Arguments to find a ShopFollow
     * @example
     * // Get one ShopFollow
     * const shopFollow = await prisma.shopFollow.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopFollowFindUniqueArgs>(args: SelectSubset<T, ShopFollowFindUniqueArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ShopFollow that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopFollowFindUniqueOrThrowArgs} args - Arguments to find a ShopFollow
     * @example
     * // Get one ShopFollow
     * const shopFollow = await prisma.shopFollow.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopFollowFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopFollowFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopFollow that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowFindFirstArgs} args - Arguments to find a ShopFollow
     * @example
     * // Get one ShopFollow
     * const shopFollow = await prisma.shopFollow.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopFollowFindFirstArgs>(args?: SelectSubset<T, ShopFollowFindFirstArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopFollow that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowFindFirstOrThrowArgs} args - Arguments to find a ShopFollow
     * @example
     * // Get one ShopFollow
     * const shopFollow = await prisma.shopFollow.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopFollowFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopFollowFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ShopFollows that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ShopFollows
     * const shopFollows = await prisma.shopFollow.findMany()
     * 
     * // Get first 10 ShopFollows
     * const shopFollows = await prisma.shopFollow.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopFollowWithIdOnly = await prisma.shopFollow.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopFollowFindManyArgs>(args?: SelectSubset<T, ShopFollowFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ShopFollow.
     * @param {ShopFollowCreateArgs} args - Arguments to create a ShopFollow.
     * @example
     * // Create one ShopFollow
     * const ShopFollow = await prisma.shopFollow.create({
     *   data: {
     *     // ... data to create a ShopFollow
     *   }
     * })
     * 
     */
    create<T extends ShopFollowCreateArgs>(args: SelectSubset<T, ShopFollowCreateArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ShopFollows.
     * @param {ShopFollowCreateManyArgs} args - Arguments to create many ShopFollows.
     * @example
     * // Create many ShopFollows
     * const shopFollow = await prisma.shopFollow.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopFollowCreateManyArgs>(args?: SelectSubset<T, ShopFollowCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ShopFollows and returns the data saved in the database.
     * @param {ShopFollowCreateManyAndReturnArgs} args - Arguments to create many ShopFollows.
     * @example
     * // Create many ShopFollows
     * const shopFollow = await prisma.shopFollow.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ShopFollows and only return the `id`
     * const shopFollowWithIdOnly = await prisma.shopFollow.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopFollowCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopFollowCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ShopFollow.
     * @param {ShopFollowDeleteArgs} args - Arguments to delete one ShopFollow.
     * @example
     * // Delete one ShopFollow
     * const ShopFollow = await prisma.shopFollow.delete({
     *   where: {
     *     // ... filter to delete one ShopFollow
     *   }
     * })
     * 
     */
    delete<T extends ShopFollowDeleteArgs>(args: SelectSubset<T, ShopFollowDeleteArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ShopFollow.
     * @param {ShopFollowUpdateArgs} args - Arguments to update one ShopFollow.
     * @example
     * // Update one ShopFollow
     * const shopFollow = await prisma.shopFollow.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopFollowUpdateArgs>(args: SelectSubset<T, ShopFollowUpdateArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ShopFollows.
     * @param {ShopFollowDeleteManyArgs} args - Arguments to filter ShopFollows to delete.
     * @example
     * // Delete a few ShopFollows
     * const { count } = await prisma.shopFollow.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopFollowDeleteManyArgs>(args?: SelectSubset<T, ShopFollowDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopFollows.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ShopFollows
     * const shopFollow = await prisma.shopFollow.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopFollowUpdateManyArgs>(args: SelectSubset<T, ShopFollowUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopFollows and returns the data updated in the database.
     * @param {ShopFollowUpdateManyAndReturnArgs} args - Arguments to update many ShopFollows.
     * @example
     * // Update many ShopFollows
     * const shopFollow = await prisma.shopFollow.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ShopFollows and only return the `id`
     * const shopFollowWithIdOnly = await prisma.shopFollow.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopFollowUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopFollowUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ShopFollow.
     * @param {ShopFollowUpsertArgs} args - Arguments to update or create a ShopFollow.
     * @example
     * // Update or create a ShopFollow
     * const shopFollow = await prisma.shopFollow.upsert({
     *   create: {
     *     // ... data to create a ShopFollow
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ShopFollow we want to update
     *   }
     * })
     */
    upsert<T extends ShopFollowUpsertArgs>(args: SelectSubset<T, ShopFollowUpsertArgs<ExtArgs>>): Prisma__ShopFollowClient<$Result.GetResult<Prisma.$ShopFollowPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ShopFollows.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowCountArgs} args - Arguments to filter ShopFollows to count.
     * @example
     * // Count the number of ShopFollows
     * const count = await prisma.shopFollow.count({
     *   where: {
     *     // ... the filter for the ShopFollows we want to count
     *   }
     * })
    **/
    count<T extends ShopFollowCountArgs>(
      args?: Subset<T, ShopFollowCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopFollowCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ShopFollow.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopFollowAggregateArgs>(args: Subset<T, ShopFollowAggregateArgs>): Prisma.PrismaPromise<GetShopFollowAggregateType<T>>

    /**
     * Group by ShopFollow.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopFollowGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopFollowGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopFollowGroupByArgs['orderBy'] }
        : { orderBy?: ShopFollowGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopFollowGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopFollowGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ShopFollow model
   */
  readonly fields: ShopFollowFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ShopFollow.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopFollowClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ShopFollow model
   */
  interface ShopFollowFieldRefs {
    readonly id: FieldRef<"ShopFollow", 'String'>
    readonly userId: FieldRef<"ShopFollow", 'String'>
    readonly shopId: FieldRef<"ShopFollow", 'String'>
    readonly createdAt: FieldRef<"ShopFollow", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ShopFollow findUnique
   */
  export type ShopFollowFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter, which ShopFollow to fetch.
     */
    where: ShopFollowWhereUniqueInput
  }

  /**
   * ShopFollow findUniqueOrThrow
   */
  export type ShopFollowFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter, which ShopFollow to fetch.
     */
    where: ShopFollowWhereUniqueInput
  }

  /**
   * ShopFollow findFirst
   */
  export type ShopFollowFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter, which ShopFollow to fetch.
     */
    where?: ShopFollowWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopFollows to fetch.
     */
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopFollows.
     */
    cursor?: ShopFollowWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopFollows from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopFollows.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopFollows.
     */
    distinct?: ShopFollowScalarFieldEnum | ShopFollowScalarFieldEnum[]
  }

  /**
   * ShopFollow findFirstOrThrow
   */
  export type ShopFollowFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter, which ShopFollow to fetch.
     */
    where?: ShopFollowWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopFollows to fetch.
     */
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopFollows.
     */
    cursor?: ShopFollowWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopFollows from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopFollows.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopFollows.
     */
    distinct?: ShopFollowScalarFieldEnum | ShopFollowScalarFieldEnum[]
  }

  /**
   * ShopFollow findMany
   */
  export type ShopFollowFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter, which ShopFollows to fetch.
     */
    where?: ShopFollowWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopFollows to fetch.
     */
    orderBy?: ShopFollowOrderByWithRelationInput | ShopFollowOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ShopFollows.
     */
    cursor?: ShopFollowWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopFollows from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopFollows.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopFollows.
     */
    distinct?: ShopFollowScalarFieldEnum | ShopFollowScalarFieldEnum[]
  }

  /**
   * ShopFollow create
   */
  export type ShopFollowCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * The data needed to create a ShopFollow.
     */
    data: XOR<ShopFollowCreateInput, ShopFollowUncheckedCreateInput>
  }

  /**
   * ShopFollow createMany
   */
  export type ShopFollowCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ShopFollows.
     */
    data: ShopFollowCreateManyInput | ShopFollowCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ShopFollow createManyAndReturn
   */
  export type ShopFollowCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * The data used to create many ShopFollows.
     */
    data: ShopFollowCreateManyInput | ShopFollowCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopFollow update
   */
  export type ShopFollowUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * The data needed to update a ShopFollow.
     */
    data: XOR<ShopFollowUpdateInput, ShopFollowUncheckedUpdateInput>
    /**
     * Choose, which ShopFollow to update.
     */
    where: ShopFollowWhereUniqueInput
  }

  /**
   * ShopFollow updateMany
   */
  export type ShopFollowUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ShopFollows.
     */
    data: XOR<ShopFollowUpdateManyMutationInput, ShopFollowUncheckedUpdateManyInput>
    /**
     * Filter which ShopFollows to update
     */
    where?: ShopFollowWhereInput
    /**
     * Limit how many ShopFollows to update.
     */
    limit?: number
  }

  /**
   * ShopFollow updateManyAndReturn
   */
  export type ShopFollowUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * The data used to update ShopFollows.
     */
    data: XOR<ShopFollowUpdateManyMutationInput, ShopFollowUncheckedUpdateManyInput>
    /**
     * Filter which ShopFollows to update
     */
    where?: ShopFollowWhereInput
    /**
     * Limit how many ShopFollows to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopFollow upsert
   */
  export type ShopFollowUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * The filter to search for the ShopFollow to update in case it exists.
     */
    where: ShopFollowWhereUniqueInput
    /**
     * In case the ShopFollow found by the `where` argument doesn't exist, create a new ShopFollow with this data.
     */
    create: XOR<ShopFollowCreateInput, ShopFollowUncheckedCreateInput>
    /**
     * In case the ShopFollow was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopFollowUpdateInput, ShopFollowUncheckedUpdateInput>
  }

  /**
   * ShopFollow delete
   */
  export type ShopFollowDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
    /**
     * Filter which ShopFollow to delete.
     */
    where: ShopFollowWhereUniqueInput
  }

  /**
   * ShopFollow deleteMany
   */
  export type ShopFollowDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopFollows to delete
     */
    where?: ShopFollowWhereInput
    /**
     * Limit how many ShopFollows to delete.
     */
    limit?: number
  }

  /**
   * ShopFollow without action
   */
  export type ShopFollowDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopFollow
     */
    select?: ShopFollowSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopFollow
     */
    omit?: ShopFollowOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopFollowInclude<ExtArgs> | null
  }


  /**
   * Model AuditLog
   */

  export type AggregateAuditLog = {
    _count: AuditLogCountAggregateOutputType | null
    _min: AuditLogMinAggregateOutputType | null
    _max: AuditLogMaxAggregateOutputType | null
  }

  export type AuditLogMinAggregateOutputType = {
    id: string | null
    timestamp: Date | null
    user: string | null
    action: string | null
    module: string | null
    actionType: string | null
    targetId: string | null
    targetName: string | null
    ipAddress: string | null
    metadata: string | null
  }

  export type AuditLogMaxAggregateOutputType = {
    id: string | null
    timestamp: Date | null
    user: string | null
    action: string | null
    module: string | null
    actionType: string | null
    targetId: string | null
    targetName: string | null
    ipAddress: string | null
    metadata: string | null
  }

  export type AuditLogCountAggregateOutputType = {
    id: number
    timestamp: number
    user: number
    action: number
    module: number
    actionType: number
    targetId: number
    targetName: number
    ipAddress: number
    metadata: number
    _all: number
  }


  export type AuditLogMinAggregateInputType = {
    id?: true
    timestamp?: true
    user?: true
    action?: true
    module?: true
    actionType?: true
    targetId?: true
    targetName?: true
    ipAddress?: true
    metadata?: true
  }

  export type AuditLogMaxAggregateInputType = {
    id?: true
    timestamp?: true
    user?: true
    action?: true
    module?: true
    actionType?: true
    targetId?: true
    targetName?: true
    ipAddress?: true
    metadata?: true
  }

  export type AuditLogCountAggregateInputType = {
    id?: true
    timestamp?: true
    user?: true
    action?: true
    module?: true
    actionType?: true
    targetId?: true
    targetName?: true
    ipAddress?: true
    metadata?: true
    _all?: true
  }

  export type AuditLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AuditLog to aggregate.
     */
    where?: AuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AuditLogs to fetch.
     */
    orderBy?: AuditLogOrderByWithRelationInput | AuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AuditLogs
    **/
    _count?: true | AuditLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AuditLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AuditLogMaxAggregateInputType
  }

  export type GetAuditLogAggregateType<T extends AuditLogAggregateArgs> = {
        [P in keyof T & keyof AggregateAuditLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAuditLog[P]>
      : GetScalarType<T[P], AggregateAuditLog[P]>
  }




  export type AuditLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AuditLogWhereInput
    orderBy?: AuditLogOrderByWithAggregationInput | AuditLogOrderByWithAggregationInput[]
    by: AuditLogScalarFieldEnum[] | AuditLogScalarFieldEnum
    having?: AuditLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AuditLogCountAggregateInputType | true
    _min?: AuditLogMinAggregateInputType
    _max?: AuditLogMaxAggregateInputType
  }

  export type AuditLogGroupByOutputType = {
    id: string
    timestamp: Date
    user: string
    action: string
    module: string | null
    actionType: string | null
    targetId: string | null
    targetName: string | null
    ipAddress: string | null
    metadata: string | null
    _count: AuditLogCountAggregateOutputType | null
    _min: AuditLogMinAggregateOutputType | null
    _max: AuditLogMaxAggregateOutputType | null
  }

  type GetAuditLogGroupByPayload<T extends AuditLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AuditLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AuditLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AuditLogGroupByOutputType[P]>
            : GetScalarType<T[P], AuditLogGroupByOutputType[P]>
        }
      >
    >


  export type AuditLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    timestamp?: boolean
    user?: boolean
    action?: boolean
    module?: boolean
    actionType?: boolean
    targetId?: boolean
    targetName?: boolean
    ipAddress?: boolean
    metadata?: boolean
  }, ExtArgs["result"]["auditLog"]>

  export type AuditLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    timestamp?: boolean
    user?: boolean
    action?: boolean
    module?: boolean
    actionType?: boolean
    targetId?: boolean
    targetName?: boolean
    ipAddress?: boolean
    metadata?: boolean
  }, ExtArgs["result"]["auditLog"]>

  export type AuditLogSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    timestamp?: boolean
    user?: boolean
    action?: boolean
    module?: boolean
    actionType?: boolean
    targetId?: boolean
    targetName?: boolean
    ipAddress?: boolean
    metadata?: boolean
  }, ExtArgs["result"]["auditLog"]>

  export type AuditLogSelectScalar = {
    id?: boolean
    timestamp?: boolean
    user?: boolean
    action?: boolean
    module?: boolean
    actionType?: boolean
    targetId?: boolean
    targetName?: boolean
    ipAddress?: boolean
    metadata?: boolean
  }

  export type AuditLogOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "timestamp" | "user" | "action" | "module" | "actionType" | "targetId" | "targetName" | "ipAddress" | "metadata", ExtArgs["result"]["auditLog"]>

  export type $AuditLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AuditLog"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      timestamp: Date
      user: string
      action: string
      module: string | null
      actionType: string | null
      targetId: string | null
      targetName: string | null
      ipAddress: string | null
      metadata: string | null
    }, ExtArgs["result"]["auditLog"]>
    composites: {}
  }

  type AuditLogGetPayload<S extends boolean | null | undefined | AuditLogDefaultArgs> = $Result.GetResult<Prisma.$AuditLogPayload, S>

  type AuditLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AuditLogFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AuditLogCountAggregateInputType | true
    }

  export interface AuditLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AuditLog'], meta: { name: 'AuditLog' } }
    /**
     * Find zero or one AuditLog that matches the filter.
     * @param {AuditLogFindUniqueArgs} args - Arguments to find a AuditLog
     * @example
     * // Get one AuditLog
     * const auditLog = await prisma.auditLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AuditLogFindUniqueArgs>(args: SelectSubset<T, AuditLogFindUniqueArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AuditLog that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AuditLogFindUniqueOrThrowArgs} args - Arguments to find a AuditLog
     * @example
     * // Get one AuditLog
     * const auditLog = await prisma.auditLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AuditLogFindUniqueOrThrowArgs>(args: SelectSubset<T, AuditLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AuditLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogFindFirstArgs} args - Arguments to find a AuditLog
     * @example
     * // Get one AuditLog
     * const auditLog = await prisma.auditLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AuditLogFindFirstArgs>(args?: SelectSubset<T, AuditLogFindFirstArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AuditLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogFindFirstOrThrowArgs} args - Arguments to find a AuditLog
     * @example
     * // Get one AuditLog
     * const auditLog = await prisma.auditLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AuditLogFindFirstOrThrowArgs>(args?: SelectSubset<T, AuditLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AuditLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AuditLogs
     * const auditLogs = await prisma.auditLog.findMany()
     * 
     * // Get first 10 AuditLogs
     * const auditLogs = await prisma.auditLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const auditLogWithIdOnly = await prisma.auditLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AuditLogFindManyArgs>(args?: SelectSubset<T, AuditLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AuditLog.
     * @param {AuditLogCreateArgs} args - Arguments to create a AuditLog.
     * @example
     * // Create one AuditLog
     * const AuditLog = await prisma.auditLog.create({
     *   data: {
     *     // ... data to create a AuditLog
     *   }
     * })
     * 
     */
    create<T extends AuditLogCreateArgs>(args: SelectSubset<T, AuditLogCreateArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AuditLogs.
     * @param {AuditLogCreateManyArgs} args - Arguments to create many AuditLogs.
     * @example
     * // Create many AuditLogs
     * const auditLog = await prisma.auditLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AuditLogCreateManyArgs>(args?: SelectSubset<T, AuditLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many AuditLogs and returns the data saved in the database.
     * @param {AuditLogCreateManyAndReturnArgs} args - Arguments to create many AuditLogs.
     * @example
     * // Create many AuditLogs
     * const auditLog = await prisma.auditLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many AuditLogs and only return the `id`
     * const auditLogWithIdOnly = await prisma.auditLog.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AuditLogCreateManyAndReturnArgs>(args?: SelectSubset<T, AuditLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a AuditLog.
     * @param {AuditLogDeleteArgs} args - Arguments to delete one AuditLog.
     * @example
     * // Delete one AuditLog
     * const AuditLog = await prisma.auditLog.delete({
     *   where: {
     *     // ... filter to delete one AuditLog
     *   }
     * })
     * 
     */
    delete<T extends AuditLogDeleteArgs>(args: SelectSubset<T, AuditLogDeleteArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AuditLog.
     * @param {AuditLogUpdateArgs} args - Arguments to update one AuditLog.
     * @example
     * // Update one AuditLog
     * const auditLog = await prisma.auditLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AuditLogUpdateArgs>(args: SelectSubset<T, AuditLogUpdateArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AuditLogs.
     * @param {AuditLogDeleteManyArgs} args - Arguments to filter AuditLogs to delete.
     * @example
     * // Delete a few AuditLogs
     * const { count } = await prisma.auditLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AuditLogDeleteManyArgs>(args?: SelectSubset<T, AuditLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AuditLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AuditLogs
     * const auditLog = await prisma.auditLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AuditLogUpdateManyArgs>(args: SelectSubset<T, AuditLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AuditLogs and returns the data updated in the database.
     * @param {AuditLogUpdateManyAndReturnArgs} args - Arguments to update many AuditLogs.
     * @example
     * // Update many AuditLogs
     * const auditLog = await prisma.auditLog.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more AuditLogs and only return the `id`
     * const auditLogWithIdOnly = await prisma.auditLog.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends AuditLogUpdateManyAndReturnArgs>(args: SelectSubset<T, AuditLogUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one AuditLog.
     * @param {AuditLogUpsertArgs} args - Arguments to update or create a AuditLog.
     * @example
     * // Update or create a AuditLog
     * const auditLog = await prisma.auditLog.upsert({
     *   create: {
     *     // ... data to create a AuditLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AuditLog we want to update
     *   }
     * })
     */
    upsert<T extends AuditLogUpsertArgs>(args: SelectSubset<T, AuditLogUpsertArgs<ExtArgs>>): Prisma__AuditLogClient<$Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AuditLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogCountArgs} args - Arguments to filter AuditLogs to count.
     * @example
     * // Count the number of AuditLogs
     * const count = await prisma.auditLog.count({
     *   where: {
     *     // ... the filter for the AuditLogs we want to count
     *   }
     * })
    **/
    count<T extends AuditLogCountArgs>(
      args?: Subset<T, AuditLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AuditLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AuditLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AuditLogAggregateArgs>(args: Subset<T, AuditLogAggregateArgs>): Prisma.PrismaPromise<GetAuditLogAggregateType<T>>

    /**
     * Group by AuditLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AuditLogGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AuditLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AuditLogGroupByArgs['orderBy'] }
        : { orderBy?: AuditLogGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AuditLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAuditLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AuditLog model
   */
  readonly fields: AuditLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AuditLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AuditLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the AuditLog model
   */
  interface AuditLogFieldRefs {
    readonly id: FieldRef<"AuditLog", 'String'>
    readonly timestamp: FieldRef<"AuditLog", 'DateTime'>
    readonly user: FieldRef<"AuditLog", 'String'>
    readonly action: FieldRef<"AuditLog", 'String'>
    readonly module: FieldRef<"AuditLog", 'String'>
    readonly actionType: FieldRef<"AuditLog", 'String'>
    readonly targetId: FieldRef<"AuditLog", 'String'>
    readonly targetName: FieldRef<"AuditLog", 'String'>
    readonly ipAddress: FieldRef<"AuditLog", 'String'>
    readonly metadata: FieldRef<"AuditLog", 'String'>
  }
    

  // Custom InputTypes
  /**
   * AuditLog findUnique
   */
  export type AuditLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AuditLog to fetch.
     */
    where: AuditLogWhereUniqueInput
  }

  /**
   * AuditLog findUniqueOrThrow
   */
  export type AuditLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AuditLog to fetch.
     */
    where: AuditLogWhereUniqueInput
  }

  /**
   * AuditLog findFirst
   */
  export type AuditLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AuditLog to fetch.
     */
    where?: AuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AuditLogs to fetch.
     */
    orderBy?: AuditLogOrderByWithRelationInput | AuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AuditLogs.
     */
    cursor?: AuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AuditLogs.
     */
    distinct?: AuditLogScalarFieldEnum | AuditLogScalarFieldEnum[]
  }

  /**
   * AuditLog findFirstOrThrow
   */
  export type AuditLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AuditLog to fetch.
     */
    where?: AuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AuditLogs to fetch.
     */
    orderBy?: AuditLogOrderByWithRelationInput | AuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AuditLogs.
     */
    cursor?: AuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AuditLogs.
     */
    distinct?: AuditLogScalarFieldEnum | AuditLogScalarFieldEnum[]
  }

  /**
   * AuditLog findMany
   */
  export type AuditLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AuditLogs to fetch.
     */
    where?: AuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AuditLogs to fetch.
     */
    orderBy?: AuditLogOrderByWithRelationInput | AuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AuditLogs.
     */
    cursor?: AuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AuditLogs.
     */
    distinct?: AuditLogScalarFieldEnum | AuditLogScalarFieldEnum[]
  }

  /**
   * AuditLog create
   */
  export type AuditLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * The data needed to create a AuditLog.
     */
    data: XOR<AuditLogCreateInput, AuditLogUncheckedCreateInput>
  }

  /**
   * AuditLog createMany
   */
  export type AuditLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AuditLogs.
     */
    data: AuditLogCreateManyInput | AuditLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AuditLog createManyAndReturn
   */
  export type AuditLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * The data used to create many AuditLogs.
     */
    data: AuditLogCreateManyInput | AuditLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AuditLog update
   */
  export type AuditLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * The data needed to update a AuditLog.
     */
    data: XOR<AuditLogUpdateInput, AuditLogUncheckedUpdateInput>
    /**
     * Choose, which AuditLog to update.
     */
    where: AuditLogWhereUniqueInput
  }

  /**
   * AuditLog updateMany
   */
  export type AuditLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AuditLogs.
     */
    data: XOR<AuditLogUpdateManyMutationInput, AuditLogUncheckedUpdateManyInput>
    /**
     * Filter which AuditLogs to update
     */
    where?: AuditLogWhereInput
    /**
     * Limit how many AuditLogs to update.
     */
    limit?: number
  }

  /**
   * AuditLog updateManyAndReturn
   */
  export type AuditLogUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * The data used to update AuditLogs.
     */
    data: XOR<AuditLogUpdateManyMutationInput, AuditLogUncheckedUpdateManyInput>
    /**
     * Filter which AuditLogs to update
     */
    where?: AuditLogWhereInput
    /**
     * Limit how many AuditLogs to update.
     */
    limit?: number
  }

  /**
   * AuditLog upsert
   */
  export type AuditLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * The filter to search for the AuditLog to update in case it exists.
     */
    where: AuditLogWhereUniqueInput
    /**
     * In case the AuditLog found by the `where` argument doesn't exist, create a new AuditLog with this data.
     */
    create: XOR<AuditLogCreateInput, AuditLogUncheckedCreateInput>
    /**
     * In case the AuditLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AuditLogUpdateInput, AuditLogUncheckedUpdateInput>
  }

  /**
   * AuditLog delete
   */
  export type AuditLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
    /**
     * Filter which AuditLog to delete.
     */
    where: AuditLogWhereUniqueInput
  }

  /**
   * AuditLog deleteMany
   */
  export type AuditLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AuditLogs to delete
     */
    where?: AuditLogWhereInput
    /**
     * Limit how many AuditLogs to delete.
     */
    limit?: number
  }

  /**
   * AuditLog without action
   */
  export type AuditLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AuditLog
     */
    select?: AuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AuditLog
     */
    omit?: AuditLogOmit<ExtArgs> | null
  }


  /**
   * Model UserAddress
   */

  export type AggregateUserAddress = {
    _count: UserAddressCountAggregateOutputType | null
    _avg: UserAddressAvgAggregateOutputType | null
    _sum: UserAddressSumAggregateOutputType | null
    _min: UserAddressMinAggregateOutputType | null
    _max: UserAddressMaxAggregateOutputType | null
  }

  export type UserAddressAvgAggregateOutputType = {
    lat: number | null
    lng: number | null
    ghnDistrictId: number | null
  }

  export type UserAddressSumAggregateOutputType = {
    lat: number | null
    lng: number | null
    ghnDistrictId: number | null
  }

  export type UserAddressMinAggregateOutputType = {
    id: string | null
    userId: string | null
    name: string | null
    phone: string | null
    region: string | null
    details: string | null
    isDefault: boolean | null
    lat: number | null
    lng: number | null
    ghnDistrictId: number | null
    ghnWardCode: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserAddressMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    name: string | null
    phone: string | null
    region: string | null
    details: string | null
    isDefault: boolean | null
    lat: number | null
    lng: number | null
    ghnDistrictId: number | null
    ghnWardCode: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserAddressCountAggregateOutputType = {
    id: number
    userId: number
    name: number
    phone: number
    region: number
    details: number
    isDefault: number
    lat: number
    lng: number
    ghnDistrictId: number
    ghnWardCode: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type UserAddressAvgAggregateInputType = {
    lat?: true
    lng?: true
    ghnDistrictId?: true
  }

  export type UserAddressSumAggregateInputType = {
    lat?: true
    lng?: true
    ghnDistrictId?: true
  }

  export type UserAddressMinAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    phone?: true
    region?: true
    details?: true
    isDefault?: true
    lat?: true
    lng?: true
    ghnDistrictId?: true
    ghnWardCode?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserAddressMaxAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    phone?: true
    region?: true
    details?: true
    isDefault?: true
    lat?: true
    lng?: true
    ghnDistrictId?: true
    ghnWardCode?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserAddressCountAggregateInputType = {
    id?: true
    userId?: true
    name?: true
    phone?: true
    region?: true
    details?: true
    isDefault?: true
    lat?: true
    lng?: true
    ghnDistrictId?: true
    ghnWardCode?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type UserAddressAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UserAddress to aggregate.
     */
    where?: UserAddressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserAddresses to fetch.
     */
    orderBy?: UserAddressOrderByWithRelationInput | UserAddressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserAddressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserAddresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserAddresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned UserAddresses
    **/
    _count?: true | UserAddressCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserAddressAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserAddressSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserAddressMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserAddressMaxAggregateInputType
  }

  export type GetUserAddressAggregateType<T extends UserAddressAggregateArgs> = {
        [P in keyof T & keyof AggregateUserAddress]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUserAddress[P]>
      : GetScalarType<T[P], AggregateUserAddress[P]>
  }




  export type UserAddressGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserAddressWhereInput
    orderBy?: UserAddressOrderByWithAggregationInput | UserAddressOrderByWithAggregationInput[]
    by: UserAddressScalarFieldEnum[] | UserAddressScalarFieldEnum
    having?: UserAddressScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserAddressCountAggregateInputType | true
    _avg?: UserAddressAvgAggregateInputType
    _sum?: UserAddressSumAggregateInputType
    _min?: UserAddressMinAggregateInputType
    _max?: UserAddressMaxAggregateInputType
  }

  export type UserAddressGroupByOutputType = {
    id: string
    userId: string
    name: string
    phone: string
    region: string
    details: string
    isDefault: boolean
    lat: number | null
    lng: number | null
    ghnDistrictId: number | null
    ghnWardCode: string | null
    createdAt: Date
    updatedAt: Date
    _count: UserAddressCountAggregateOutputType | null
    _avg: UserAddressAvgAggregateOutputType | null
    _sum: UserAddressSumAggregateOutputType | null
    _min: UserAddressMinAggregateOutputType | null
    _max: UserAddressMaxAggregateOutputType | null
  }

  type GetUserAddressGroupByPayload<T extends UserAddressGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserAddressGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserAddressGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserAddressGroupByOutputType[P]>
            : GetScalarType<T[P], UserAddressGroupByOutputType[P]>
        }
      >
    >


  export type UserAddressSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    phone?: boolean
    region?: boolean
    details?: boolean
    isDefault?: boolean
    lat?: boolean
    lng?: boolean
    ghnDistrictId?: boolean
    ghnWardCode?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userAddress"]>

  export type UserAddressSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    phone?: boolean
    region?: boolean
    details?: boolean
    isDefault?: boolean
    lat?: boolean
    lng?: boolean
    ghnDistrictId?: boolean
    ghnWardCode?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userAddress"]>

  export type UserAddressSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    name?: boolean
    phone?: boolean
    region?: boolean
    details?: boolean
    isDefault?: boolean
    lat?: boolean
    lng?: boolean
    ghnDistrictId?: boolean
    ghnWardCode?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["userAddress"]>

  export type UserAddressSelectScalar = {
    id?: boolean
    userId?: boolean
    name?: boolean
    phone?: boolean
    region?: boolean
    details?: boolean
    isDefault?: boolean
    lat?: boolean
    lng?: boolean
    ghnDistrictId?: boolean
    ghnWardCode?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type UserAddressOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "name" | "phone" | "region" | "details" | "isDefault" | "lat" | "lng" | "ghnDistrictId" | "ghnWardCode" | "createdAt" | "updatedAt", ExtArgs["result"]["userAddress"]>
  export type UserAddressInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UserAddressIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UserAddressIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $UserAddressPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "UserAddress"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      name: string
      phone: string
      region: string
      details: string
      isDefault: boolean
      lat: number | null
      lng: number | null
      ghnDistrictId: number | null
      ghnWardCode: string | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["userAddress"]>
    composites: {}
  }

  type UserAddressGetPayload<S extends boolean | null | undefined | UserAddressDefaultArgs> = $Result.GetResult<Prisma.$UserAddressPayload, S>

  type UserAddressCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserAddressFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserAddressCountAggregateInputType | true
    }

  export interface UserAddressDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['UserAddress'], meta: { name: 'UserAddress' } }
    /**
     * Find zero or one UserAddress that matches the filter.
     * @param {UserAddressFindUniqueArgs} args - Arguments to find a UserAddress
     * @example
     * // Get one UserAddress
     * const userAddress = await prisma.userAddress.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserAddressFindUniqueArgs>(args: SelectSubset<T, UserAddressFindUniqueArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one UserAddress that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserAddressFindUniqueOrThrowArgs} args - Arguments to find a UserAddress
     * @example
     * // Get one UserAddress
     * const userAddress = await prisma.userAddress.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserAddressFindUniqueOrThrowArgs>(args: SelectSubset<T, UserAddressFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UserAddress that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressFindFirstArgs} args - Arguments to find a UserAddress
     * @example
     * // Get one UserAddress
     * const userAddress = await prisma.userAddress.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserAddressFindFirstArgs>(args?: SelectSubset<T, UserAddressFindFirstArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UserAddress that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressFindFirstOrThrowArgs} args - Arguments to find a UserAddress
     * @example
     * // Get one UserAddress
     * const userAddress = await prisma.userAddress.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserAddressFindFirstOrThrowArgs>(args?: SelectSubset<T, UserAddressFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more UserAddresses that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all UserAddresses
     * const userAddresses = await prisma.userAddress.findMany()
     * 
     * // Get first 10 UserAddresses
     * const userAddresses = await prisma.userAddress.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userAddressWithIdOnly = await prisma.userAddress.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserAddressFindManyArgs>(args?: SelectSubset<T, UserAddressFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a UserAddress.
     * @param {UserAddressCreateArgs} args - Arguments to create a UserAddress.
     * @example
     * // Create one UserAddress
     * const UserAddress = await prisma.userAddress.create({
     *   data: {
     *     // ... data to create a UserAddress
     *   }
     * })
     * 
     */
    create<T extends UserAddressCreateArgs>(args: SelectSubset<T, UserAddressCreateArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many UserAddresses.
     * @param {UserAddressCreateManyArgs} args - Arguments to create many UserAddresses.
     * @example
     * // Create many UserAddresses
     * const userAddress = await prisma.userAddress.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserAddressCreateManyArgs>(args?: SelectSubset<T, UserAddressCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many UserAddresses and returns the data saved in the database.
     * @param {UserAddressCreateManyAndReturnArgs} args - Arguments to create many UserAddresses.
     * @example
     * // Create many UserAddresses
     * const userAddress = await prisma.userAddress.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many UserAddresses and only return the `id`
     * const userAddressWithIdOnly = await prisma.userAddress.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserAddressCreateManyAndReturnArgs>(args?: SelectSubset<T, UserAddressCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a UserAddress.
     * @param {UserAddressDeleteArgs} args - Arguments to delete one UserAddress.
     * @example
     * // Delete one UserAddress
     * const UserAddress = await prisma.userAddress.delete({
     *   where: {
     *     // ... filter to delete one UserAddress
     *   }
     * })
     * 
     */
    delete<T extends UserAddressDeleteArgs>(args: SelectSubset<T, UserAddressDeleteArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one UserAddress.
     * @param {UserAddressUpdateArgs} args - Arguments to update one UserAddress.
     * @example
     * // Update one UserAddress
     * const userAddress = await prisma.userAddress.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserAddressUpdateArgs>(args: SelectSubset<T, UserAddressUpdateArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more UserAddresses.
     * @param {UserAddressDeleteManyArgs} args - Arguments to filter UserAddresses to delete.
     * @example
     * // Delete a few UserAddresses
     * const { count } = await prisma.userAddress.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserAddressDeleteManyArgs>(args?: SelectSubset<T, UserAddressDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UserAddresses.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many UserAddresses
     * const userAddress = await prisma.userAddress.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserAddressUpdateManyArgs>(args: SelectSubset<T, UserAddressUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UserAddresses and returns the data updated in the database.
     * @param {UserAddressUpdateManyAndReturnArgs} args - Arguments to update many UserAddresses.
     * @example
     * // Update many UserAddresses
     * const userAddress = await prisma.userAddress.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more UserAddresses and only return the `id`
     * const userAddressWithIdOnly = await prisma.userAddress.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends UserAddressUpdateManyAndReturnArgs>(args: SelectSubset<T, UserAddressUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one UserAddress.
     * @param {UserAddressUpsertArgs} args - Arguments to update or create a UserAddress.
     * @example
     * // Update or create a UserAddress
     * const userAddress = await prisma.userAddress.upsert({
     *   create: {
     *     // ... data to create a UserAddress
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the UserAddress we want to update
     *   }
     * })
     */
    upsert<T extends UserAddressUpsertArgs>(args: SelectSubset<T, UserAddressUpsertArgs<ExtArgs>>): Prisma__UserAddressClient<$Result.GetResult<Prisma.$UserAddressPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of UserAddresses.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressCountArgs} args - Arguments to filter UserAddresses to count.
     * @example
     * // Count the number of UserAddresses
     * const count = await prisma.userAddress.count({
     *   where: {
     *     // ... the filter for the UserAddresses we want to count
     *   }
     * })
    **/
    count<T extends UserAddressCountArgs>(
      args?: Subset<T, UserAddressCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserAddressCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a UserAddress.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UserAddressAggregateArgs>(args: Subset<T, UserAddressAggregateArgs>): Prisma.PrismaPromise<GetUserAddressAggregateType<T>>

    /**
     * Group by UserAddress.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAddressGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends UserAddressGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserAddressGroupByArgs['orderBy'] }
        : { orderBy?: UserAddressGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, UserAddressGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserAddressGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the UserAddress model
   */
  readonly fields: UserAddressFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for UserAddress.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserAddressClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the UserAddress model
   */
  interface UserAddressFieldRefs {
    readonly id: FieldRef<"UserAddress", 'String'>
    readonly userId: FieldRef<"UserAddress", 'String'>
    readonly name: FieldRef<"UserAddress", 'String'>
    readonly phone: FieldRef<"UserAddress", 'String'>
    readonly region: FieldRef<"UserAddress", 'String'>
    readonly details: FieldRef<"UserAddress", 'String'>
    readonly isDefault: FieldRef<"UserAddress", 'Boolean'>
    readonly lat: FieldRef<"UserAddress", 'Float'>
    readonly lng: FieldRef<"UserAddress", 'Float'>
    readonly ghnDistrictId: FieldRef<"UserAddress", 'Int'>
    readonly ghnWardCode: FieldRef<"UserAddress", 'String'>
    readonly createdAt: FieldRef<"UserAddress", 'DateTime'>
    readonly updatedAt: FieldRef<"UserAddress", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * UserAddress findUnique
   */
  export type UserAddressFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter, which UserAddress to fetch.
     */
    where: UserAddressWhereUniqueInput
  }

  /**
   * UserAddress findUniqueOrThrow
   */
  export type UserAddressFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter, which UserAddress to fetch.
     */
    where: UserAddressWhereUniqueInput
  }

  /**
   * UserAddress findFirst
   */
  export type UserAddressFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter, which UserAddress to fetch.
     */
    where?: UserAddressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserAddresses to fetch.
     */
    orderBy?: UserAddressOrderByWithRelationInput | UserAddressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UserAddresses.
     */
    cursor?: UserAddressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserAddresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserAddresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UserAddresses.
     */
    distinct?: UserAddressScalarFieldEnum | UserAddressScalarFieldEnum[]
  }

  /**
   * UserAddress findFirstOrThrow
   */
  export type UserAddressFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter, which UserAddress to fetch.
     */
    where?: UserAddressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserAddresses to fetch.
     */
    orderBy?: UserAddressOrderByWithRelationInput | UserAddressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UserAddresses.
     */
    cursor?: UserAddressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserAddresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserAddresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UserAddresses.
     */
    distinct?: UserAddressScalarFieldEnum | UserAddressScalarFieldEnum[]
  }

  /**
   * UserAddress findMany
   */
  export type UserAddressFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter, which UserAddresses to fetch.
     */
    where?: UserAddressWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UserAddresses to fetch.
     */
    orderBy?: UserAddressOrderByWithRelationInput | UserAddressOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing UserAddresses.
     */
    cursor?: UserAddressWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UserAddresses from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UserAddresses.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UserAddresses.
     */
    distinct?: UserAddressScalarFieldEnum | UserAddressScalarFieldEnum[]
  }

  /**
   * UserAddress create
   */
  export type UserAddressCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * The data needed to create a UserAddress.
     */
    data: XOR<UserAddressCreateInput, UserAddressUncheckedCreateInput>
  }

  /**
   * UserAddress createMany
   */
  export type UserAddressCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many UserAddresses.
     */
    data: UserAddressCreateManyInput | UserAddressCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * UserAddress createManyAndReturn
   */
  export type UserAddressCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * The data used to create many UserAddresses.
     */
    data: UserAddressCreateManyInput | UserAddressCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * UserAddress update
   */
  export type UserAddressUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * The data needed to update a UserAddress.
     */
    data: XOR<UserAddressUpdateInput, UserAddressUncheckedUpdateInput>
    /**
     * Choose, which UserAddress to update.
     */
    where: UserAddressWhereUniqueInput
  }

  /**
   * UserAddress updateMany
   */
  export type UserAddressUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update UserAddresses.
     */
    data: XOR<UserAddressUpdateManyMutationInput, UserAddressUncheckedUpdateManyInput>
    /**
     * Filter which UserAddresses to update
     */
    where?: UserAddressWhereInput
    /**
     * Limit how many UserAddresses to update.
     */
    limit?: number
  }

  /**
   * UserAddress updateManyAndReturn
   */
  export type UserAddressUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * The data used to update UserAddresses.
     */
    data: XOR<UserAddressUpdateManyMutationInput, UserAddressUncheckedUpdateManyInput>
    /**
     * Filter which UserAddresses to update
     */
    where?: UserAddressWhereInput
    /**
     * Limit how many UserAddresses to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * UserAddress upsert
   */
  export type UserAddressUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * The filter to search for the UserAddress to update in case it exists.
     */
    where: UserAddressWhereUniqueInput
    /**
     * In case the UserAddress found by the `where` argument doesn't exist, create a new UserAddress with this data.
     */
    create: XOR<UserAddressCreateInput, UserAddressUncheckedCreateInput>
    /**
     * In case the UserAddress was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserAddressUpdateInput, UserAddressUncheckedUpdateInput>
  }

  /**
   * UserAddress delete
   */
  export type UserAddressDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
    /**
     * Filter which UserAddress to delete.
     */
    where: UserAddressWhereUniqueInput
  }

  /**
   * UserAddress deleteMany
   */
  export type UserAddressDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UserAddresses to delete
     */
    where?: UserAddressWhereInput
    /**
     * Limit how many UserAddresses to delete.
     */
    limit?: number
  }

  /**
   * UserAddress without action
   */
  export type UserAddressDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserAddress
     */
    select?: UserAddressSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UserAddress
     */
    omit?: UserAddressOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserAddressInclude<ExtArgs> | null
  }


  /**
   * Model ShopUpdateRequest
   */

  export type AggregateShopUpdateRequest = {
    _count: ShopUpdateRequestCountAggregateOutputType | null
    _min: ShopUpdateRequestMinAggregateOutputType | null
    _max: ShopUpdateRequestMaxAggregateOutputType | null
  }

  export type ShopUpdateRequestMinAggregateOutputType = {
    id: string | null
    shopId: string | null
    reason: string | null
    status: string | null
    rejectionReason: string | null
    reviewedBy: string | null
    reviewedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopUpdateRequestMaxAggregateOutputType = {
    id: string | null
    shopId: string | null
    reason: string | null
    status: string | null
    rejectionReason: string | null
    reviewedBy: string | null
    reviewedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type ShopUpdateRequestCountAggregateOutputType = {
    id: number
    shopId: number
    oldData: number
    newData: number
    reason: number
    status: number
    rejectionReason: number
    reviewedBy: number
    reviewedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type ShopUpdateRequestMinAggregateInputType = {
    id?: true
    shopId?: true
    reason?: true
    status?: true
    rejectionReason?: true
    reviewedBy?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopUpdateRequestMaxAggregateInputType = {
    id?: true
    shopId?: true
    reason?: true
    status?: true
    rejectionReason?: true
    reviewedBy?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type ShopUpdateRequestCountAggregateInputType = {
    id?: true
    shopId?: true
    oldData?: true
    newData?: true
    reason?: true
    status?: true
    rejectionReason?: true
    reviewedBy?: true
    reviewedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type ShopUpdateRequestAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopUpdateRequest to aggregate.
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopUpdateRequests to fetch.
     */
    orderBy?: ShopUpdateRequestOrderByWithRelationInput | ShopUpdateRequestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ShopUpdateRequestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopUpdateRequests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopUpdateRequests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ShopUpdateRequests
    **/
    _count?: true | ShopUpdateRequestCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ShopUpdateRequestMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ShopUpdateRequestMaxAggregateInputType
  }

  export type GetShopUpdateRequestAggregateType<T extends ShopUpdateRequestAggregateArgs> = {
        [P in keyof T & keyof AggregateShopUpdateRequest]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateShopUpdateRequest[P]>
      : GetScalarType<T[P], AggregateShopUpdateRequest[P]>
  }




  export type ShopUpdateRequestGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ShopUpdateRequestWhereInput
    orderBy?: ShopUpdateRequestOrderByWithAggregationInput | ShopUpdateRequestOrderByWithAggregationInput[]
    by: ShopUpdateRequestScalarFieldEnum[] | ShopUpdateRequestScalarFieldEnum
    having?: ShopUpdateRequestScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ShopUpdateRequestCountAggregateInputType | true
    _min?: ShopUpdateRequestMinAggregateInputType
    _max?: ShopUpdateRequestMaxAggregateInputType
  }

  export type ShopUpdateRequestGroupByOutputType = {
    id: string
    shopId: string
    oldData: JsonValue
    newData: JsonValue
    reason: string | null
    status: string
    rejectionReason: string | null
    reviewedBy: string | null
    reviewedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: ShopUpdateRequestCountAggregateOutputType | null
    _min: ShopUpdateRequestMinAggregateOutputType | null
    _max: ShopUpdateRequestMaxAggregateOutputType | null
  }

  type GetShopUpdateRequestGroupByPayload<T extends ShopUpdateRequestGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ShopUpdateRequestGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ShopUpdateRequestGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ShopUpdateRequestGroupByOutputType[P]>
            : GetScalarType<T[P], ShopUpdateRequestGroupByOutputType[P]>
        }
      >
    >


  export type ShopUpdateRequestSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    oldData?: boolean
    newData?: boolean
    reason?: boolean
    status?: boolean
    rejectionReason?: boolean
    reviewedBy?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopUpdateRequest"]>

  export type ShopUpdateRequestSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    oldData?: boolean
    newData?: boolean
    reason?: boolean
    status?: boolean
    rejectionReason?: boolean
    reviewedBy?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopUpdateRequest"]>

  export type ShopUpdateRequestSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    shopId?: boolean
    oldData?: boolean
    newData?: boolean
    reason?: boolean
    status?: boolean
    rejectionReason?: boolean
    reviewedBy?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["shopUpdateRequest"]>

  export type ShopUpdateRequestSelectScalar = {
    id?: boolean
    shopId?: boolean
    oldData?: boolean
    newData?: boolean
    reason?: boolean
    status?: boolean
    rejectionReason?: boolean
    reviewedBy?: boolean
    reviewedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type ShopUpdateRequestOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "shopId" | "oldData" | "newData" | "reason" | "status" | "rejectionReason" | "reviewedBy" | "reviewedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["shopUpdateRequest"]>
  export type ShopUpdateRequestInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopUpdateRequestIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }
  export type ShopUpdateRequestIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    shop?: boolean | ShopDefaultArgs<ExtArgs>
  }

  export type $ShopUpdateRequestPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ShopUpdateRequest"
    objects: {
      shop: Prisma.$ShopPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      shopId: string
      oldData: Prisma.JsonValue
      newData: Prisma.JsonValue
      reason: string | null
      status: string
      rejectionReason: string | null
      reviewedBy: string | null
      reviewedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["shopUpdateRequest"]>
    composites: {}
  }

  type ShopUpdateRequestGetPayload<S extends boolean | null | undefined | ShopUpdateRequestDefaultArgs> = $Result.GetResult<Prisma.$ShopUpdateRequestPayload, S>

  type ShopUpdateRequestCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ShopUpdateRequestFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ShopUpdateRequestCountAggregateInputType | true
    }

  export interface ShopUpdateRequestDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ShopUpdateRequest'], meta: { name: 'ShopUpdateRequest' } }
    /**
     * Find zero or one ShopUpdateRequest that matches the filter.
     * @param {ShopUpdateRequestFindUniqueArgs} args - Arguments to find a ShopUpdateRequest
     * @example
     * // Get one ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ShopUpdateRequestFindUniqueArgs>(args: SelectSubset<T, ShopUpdateRequestFindUniqueArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ShopUpdateRequest that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ShopUpdateRequestFindUniqueOrThrowArgs} args - Arguments to find a ShopUpdateRequest
     * @example
     * // Get one ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ShopUpdateRequestFindUniqueOrThrowArgs>(args: SelectSubset<T, ShopUpdateRequestFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopUpdateRequest that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestFindFirstArgs} args - Arguments to find a ShopUpdateRequest
     * @example
     * // Get one ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ShopUpdateRequestFindFirstArgs>(args?: SelectSubset<T, ShopUpdateRequestFindFirstArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ShopUpdateRequest that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestFindFirstOrThrowArgs} args - Arguments to find a ShopUpdateRequest
     * @example
     * // Get one ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ShopUpdateRequestFindFirstOrThrowArgs>(args?: SelectSubset<T, ShopUpdateRequestFindFirstOrThrowArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ShopUpdateRequests that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ShopUpdateRequests
     * const shopUpdateRequests = await prisma.shopUpdateRequest.findMany()
     * 
     * // Get first 10 ShopUpdateRequests
     * const shopUpdateRequests = await prisma.shopUpdateRequest.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const shopUpdateRequestWithIdOnly = await prisma.shopUpdateRequest.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ShopUpdateRequestFindManyArgs>(args?: SelectSubset<T, ShopUpdateRequestFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ShopUpdateRequest.
     * @param {ShopUpdateRequestCreateArgs} args - Arguments to create a ShopUpdateRequest.
     * @example
     * // Create one ShopUpdateRequest
     * const ShopUpdateRequest = await prisma.shopUpdateRequest.create({
     *   data: {
     *     // ... data to create a ShopUpdateRequest
     *   }
     * })
     * 
     */
    create<T extends ShopUpdateRequestCreateArgs>(args: SelectSubset<T, ShopUpdateRequestCreateArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ShopUpdateRequests.
     * @param {ShopUpdateRequestCreateManyArgs} args - Arguments to create many ShopUpdateRequests.
     * @example
     * // Create many ShopUpdateRequests
     * const shopUpdateRequest = await prisma.shopUpdateRequest.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ShopUpdateRequestCreateManyArgs>(args?: SelectSubset<T, ShopUpdateRequestCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ShopUpdateRequests and returns the data saved in the database.
     * @param {ShopUpdateRequestCreateManyAndReturnArgs} args - Arguments to create many ShopUpdateRequests.
     * @example
     * // Create many ShopUpdateRequests
     * const shopUpdateRequest = await prisma.shopUpdateRequest.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ShopUpdateRequests and only return the `id`
     * const shopUpdateRequestWithIdOnly = await prisma.shopUpdateRequest.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ShopUpdateRequestCreateManyAndReturnArgs>(args?: SelectSubset<T, ShopUpdateRequestCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ShopUpdateRequest.
     * @param {ShopUpdateRequestDeleteArgs} args - Arguments to delete one ShopUpdateRequest.
     * @example
     * // Delete one ShopUpdateRequest
     * const ShopUpdateRequest = await prisma.shopUpdateRequest.delete({
     *   where: {
     *     // ... filter to delete one ShopUpdateRequest
     *   }
     * })
     * 
     */
    delete<T extends ShopUpdateRequestDeleteArgs>(args: SelectSubset<T, ShopUpdateRequestDeleteArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ShopUpdateRequest.
     * @param {ShopUpdateRequestUpdateArgs} args - Arguments to update one ShopUpdateRequest.
     * @example
     * // Update one ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ShopUpdateRequestUpdateArgs>(args: SelectSubset<T, ShopUpdateRequestUpdateArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ShopUpdateRequests.
     * @param {ShopUpdateRequestDeleteManyArgs} args - Arguments to filter ShopUpdateRequests to delete.
     * @example
     * // Delete a few ShopUpdateRequests
     * const { count } = await prisma.shopUpdateRequest.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ShopUpdateRequestDeleteManyArgs>(args?: SelectSubset<T, ShopUpdateRequestDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopUpdateRequests.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ShopUpdateRequests
     * const shopUpdateRequest = await prisma.shopUpdateRequest.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ShopUpdateRequestUpdateManyArgs>(args: SelectSubset<T, ShopUpdateRequestUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ShopUpdateRequests and returns the data updated in the database.
     * @param {ShopUpdateRequestUpdateManyAndReturnArgs} args - Arguments to update many ShopUpdateRequests.
     * @example
     * // Update many ShopUpdateRequests
     * const shopUpdateRequest = await prisma.shopUpdateRequest.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ShopUpdateRequests and only return the `id`
     * const shopUpdateRequestWithIdOnly = await prisma.shopUpdateRequest.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ShopUpdateRequestUpdateManyAndReturnArgs>(args: SelectSubset<T, ShopUpdateRequestUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ShopUpdateRequest.
     * @param {ShopUpdateRequestUpsertArgs} args - Arguments to update or create a ShopUpdateRequest.
     * @example
     * // Update or create a ShopUpdateRequest
     * const shopUpdateRequest = await prisma.shopUpdateRequest.upsert({
     *   create: {
     *     // ... data to create a ShopUpdateRequest
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ShopUpdateRequest we want to update
     *   }
     * })
     */
    upsert<T extends ShopUpdateRequestUpsertArgs>(args: SelectSubset<T, ShopUpdateRequestUpsertArgs<ExtArgs>>): Prisma__ShopUpdateRequestClient<$Result.GetResult<Prisma.$ShopUpdateRequestPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ShopUpdateRequests.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestCountArgs} args - Arguments to filter ShopUpdateRequests to count.
     * @example
     * // Count the number of ShopUpdateRequests
     * const count = await prisma.shopUpdateRequest.count({
     *   where: {
     *     // ... the filter for the ShopUpdateRequests we want to count
     *   }
     * })
    **/
    count<T extends ShopUpdateRequestCountArgs>(
      args?: Subset<T, ShopUpdateRequestCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ShopUpdateRequestCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ShopUpdateRequest.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ShopUpdateRequestAggregateArgs>(args: Subset<T, ShopUpdateRequestAggregateArgs>): Prisma.PrismaPromise<GetShopUpdateRequestAggregateType<T>>

    /**
     * Group by ShopUpdateRequest.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ShopUpdateRequestGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ShopUpdateRequestGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ShopUpdateRequestGroupByArgs['orderBy'] }
        : { orderBy?: ShopUpdateRequestGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ShopUpdateRequestGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetShopUpdateRequestGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ShopUpdateRequest model
   */
  readonly fields: ShopUpdateRequestFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ShopUpdateRequest.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ShopUpdateRequestClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    shop<T extends ShopDefaultArgs<ExtArgs> = {}>(args?: Subset<T, ShopDefaultArgs<ExtArgs>>): Prisma__ShopClient<$Result.GetResult<Prisma.$ShopPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the ShopUpdateRequest model
   */
  interface ShopUpdateRequestFieldRefs {
    readonly id: FieldRef<"ShopUpdateRequest", 'String'>
    readonly shopId: FieldRef<"ShopUpdateRequest", 'String'>
    readonly oldData: FieldRef<"ShopUpdateRequest", 'Json'>
    readonly newData: FieldRef<"ShopUpdateRequest", 'Json'>
    readonly reason: FieldRef<"ShopUpdateRequest", 'String'>
    readonly status: FieldRef<"ShopUpdateRequest", 'String'>
    readonly rejectionReason: FieldRef<"ShopUpdateRequest", 'String'>
    readonly reviewedBy: FieldRef<"ShopUpdateRequest", 'String'>
    readonly reviewedAt: FieldRef<"ShopUpdateRequest", 'DateTime'>
    readonly createdAt: FieldRef<"ShopUpdateRequest", 'DateTime'>
    readonly updatedAt: FieldRef<"ShopUpdateRequest", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ShopUpdateRequest findUnique
   */
  export type ShopUpdateRequestFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter, which ShopUpdateRequest to fetch.
     */
    where: ShopUpdateRequestWhereUniqueInput
  }

  /**
   * ShopUpdateRequest findUniqueOrThrow
   */
  export type ShopUpdateRequestFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter, which ShopUpdateRequest to fetch.
     */
    where: ShopUpdateRequestWhereUniqueInput
  }

  /**
   * ShopUpdateRequest findFirst
   */
  export type ShopUpdateRequestFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter, which ShopUpdateRequest to fetch.
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopUpdateRequests to fetch.
     */
    orderBy?: ShopUpdateRequestOrderByWithRelationInput | ShopUpdateRequestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopUpdateRequests.
     */
    cursor?: ShopUpdateRequestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopUpdateRequests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopUpdateRequests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopUpdateRequests.
     */
    distinct?: ShopUpdateRequestScalarFieldEnum | ShopUpdateRequestScalarFieldEnum[]
  }

  /**
   * ShopUpdateRequest findFirstOrThrow
   */
  export type ShopUpdateRequestFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter, which ShopUpdateRequest to fetch.
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopUpdateRequests to fetch.
     */
    orderBy?: ShopUpdateRequestOrderByWithRelationInput | ShopUpdateRequestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ShopUpdateRequests.
     */
    cursor?: ShopUpdateRequestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopUpdateRequests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopUpdateRequests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopUpdateRequests.
     */
    distinct?: ShopUpdateRequestScalarFieldEnum | ShopUpdateRequestScalarFieldEnum[]
  }

  /**
   * ShopUpdateRequest findMany
   */
  export type ShopUpdateRequestFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter, which ShopUpdateRequests to fetch.
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ShopUpdateRequests to fetch.
     */
    orderBy?: ShopUpdateRequestOrderByWithRelationInput | ShopUpdateRequestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ShopUpdateRequests.
     */
    cursor?: ShopUpdateRequestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ShopUpdateRequests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ShopUpdateRequests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ShopUpdateRequests.
     */
    distinct?: ShopUpdateRequestScalarFieldEnum | ShopUpdateRequestScalarFieldEnum[]
  }

  /**
   * ShopUpdateRequest create
   */
  export type ShopUpdateRequestCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * The data needed to create a ShopUpdateRequest.
     */
    data: XOR<ShopUpdateRequestCreateInput, ShopUpdateRequestUncheckedCreateInput>
  }

  /**
   * ShopUpdateRequest createMany
   */
  export type ShopUpdateRequestCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ShopUpdateRequests.
     */
    data: ShopUpdateRequestCreateManyInput | ShopUpdateRequestCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ShopUpdateRequest createManyAndReturn
   */
  export type ShopUpdateRequestCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * The data used to create many ShopUpdateRequests.
     */
    data: ShopUpdateRequestCreateManyInput | ShopUpdateRequestCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopUpdateRequest update
   */
  export type ShopUpdateRequestUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * The data needed to update a ShopUpdateRequest.
     */
    data: XOR<ShopUpdateRequestUpdateInput, ShopUpdateRequestUncheckedUpdateInput>
    /**
     * Choose, which ShopUpdateRequest to update.
     */
    where: ShopUpdateRequestWhereUniqueInput
  }

  /**
   * ShopUpdateRequest updateMany
   */
  export type ShopUpdateRequestUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ShopUpdateRequests.
     */
    data: XOR<ShopUpdateRequestUpdateManyMutationInput, ShopUpdateRequestUncheckedUpdateManyInput>
    /**
     * Filter which ShopUpdateRequests to update
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * Limit how many ShopUpdateRequests to update.
     */
    limit?: number
  }

  /**
   * ShopUpdateRequest updateManyAndReturn
   */
  export type ShopUpdateRequestUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * The data used to update ShopUpdateRequests.
     */
    data: XOR<ShopUpdateRequestUpdateManyMutationInput, ShopUpdateRequestUncheckedUpdateManyInput>
    /**
     * Filter which ShopUpdateRequests to update
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * Limit how many ShopUpdateRequests to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ShopUpdateRequest upsert
   */
  export type ShopUpdateRequestUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * The filter to search for the ShopUpdateRequest to update in case it exists.
     */
    where: ShopUpdateRequestWhereUniqueInput
    /**
     * In case the ShopUpdateRequest found by the `where` argument doesn't exist, create a new ShopUpdateRequest with this data.
     */
    create: XOR<ShopUpdateRequestCreateInput, ShopUpdateRequestUncheckedCreateInput>
    /**
     * In case the ShopUpdateRequest was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ShopUpdateRequestUpdateInput, ShopUpdateRequestUncheckedUpdateInput>
  }

  /**
   * ShopUpdateRequest delete
   */
  export type ShopUpdateRequestDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
    /**
     * Filter which ShopUpdateRequest to delete.
     */
    where: ShopUpdateRequestWhereUniqueInput
  }

  /**
   * ShopUpdateRequest deleteMany
   */
  export type ShopUpdateRequestDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ShopUpdateRequests to delete
     */
    where?: ShopUpdateRequestWhereInput
    /**
     * Limit how many ShopUpdateRequests to delete.
     */
    limit?: number
  }

  /**
   * ShopUpdateRequest without action
   */
  export type ShopUpdateRequestDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ShopUpdateRequest
     */
    select?: ShopUpdateRequestSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ShopUpdateRequest
     */
    omit?: ShopUpdateRequestOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ShopUpdateRequestInclude<ExtArgs> | null
  }


  /**
   * Model EmailOtp
   */

  export type AggregateEmailOtp = {
    _count: EmailOtpCountAggregateOutputType | null
    _avg: EmailOtpAvgAggregateOutputType | null
    _sum: EmailOtpSumAggregateOutputType | null
    _min: EmailOtpMinAggregateOutputType | null
    _max: EmailOtpMaxAggregateOutputType | null
  }

  export type EmailOtpAvgAggregateOutputType = {
    attempts: number | null
  }

  export type EmailOtpSumAggregateOutputType = {
    attempts: number | null
  }

  export type EmailOtpMinAggregateOutputType = {
    id: string | null
    email: string | null
    purpose: string | null
    codeHash: string | null
    attempts: number | null
    expiresAt: Date | null
    usedAt: Date | null
    createdAt: Date | null
  }

  export type EmailOtpMaxAggregateOutputType = {
    id: string | null
    email: string | null
    purpose: string | null
    codeHash: string | null
    attempts: number | null
    expiresAt: Date | null
    usedAt: Date | null
    createdAt: Date | null
  }

  export type EmailOtpCountAggregateOutputType = {
    id: number
    email: number
    purpose: number
    codeHash: number
    attempts: number
    expiresAt: number
    usedAt: number
    createdAt: number
    _all: number
  }


  export type EmailOtpAvgAggregateInputType = {
    attempts?: true
  }

  export type EmailOtpSumAggregateInputType = {
    attempts?: true
  }

  export type EmailOtpMinAggregateInputType = {
    id?: true
    email?: true
    purpose?: true
    codeHash?: true
    attempts?: true
    expiresAt?: true
    usedAt?: true
    createdAt?: true
  }

  export type EmailOtpMaxAggregateInputType = {
    id?: true
    email?: true
    purpose?: true
    codeHash?: true
    attempts?: true
    expiresAt?: true
    usedAt?: true
    createdAt?: true
  }

  export type EmailOtpCountAggregateInputType = {
    id?: true
    email?: true
    purpose?: true
    codeHash?: true
    attempts?: true
    expiresAt?: true
    usedAt?: true
    createdAt?: true
    _all?: true
  }

  export type EmailOtpAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailOtp to aggregate.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EmailOtps
    **/
    _count?: true | EmailOtpCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: EmailOtpAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: EmailOtpSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EmailOtpMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EmailOtpMaxAggregateInputType
  }

  export type GetEmailOtpAggregateType<T extends EmailOtpAggregateArgs> = {
        [P in keyof T & keyof AggregateEmailOtp]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEmailOtp[P]>
      : GetScalarType<T[P], AggregateEmailOtp[P]>
  }




  export type EmailOtpGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailOtpWhereInput
    orderBy?: EmailOtpOrderByWithAggregationInput | EmailOtpOrderByWithAggregationInput[]
    by: EmailOtpScalarFieldEnum[] | EmailOtpScalarFieldEnum
    having?: EmailOtpScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EmailOtpCountAggregateInputType | true
    _avg?: EmailOtpAvgAggregateInputType
    _sum?: EmailOtpSumAggregateInputType
    _min?: EmailOtpMinAggregateInputType
    _max?: EmailOtpMaxAggregateInputType
  }

  export type EmailOtpGroupByOutputType = {
    id: string
    email: string
    purpose: string
    codeHash: string
    attempts: number
    expiresAt: Date
    usedAt: Date | null
    createdAt: Date
    _count: EmailOtpCountAggregateOutputType | null
    _avg: EmailOtpAvgAggregateOutputType | null
    _sum: EmailOtpSumAggregateOutputType | null
    _min: EmailOtpMinAggregateOutputType | null
    _max: EmailOtpMaxAggregateOutputType | null
  }

  type GetEmailOtpGroupByPayload<T extends EmailOtpGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EmailOtpGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EmailOtpGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EmailOtpGroupByOutputType[P]>
            : GetScalarType<T[P], EmailOtpGroupByOutputType[P]>
        }
      >
    >


  export type EmailOtpSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    purpose?: boolean
    codeHash?: boolean
    attempts?: boolean
    expiresAt?: boolean
    usedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    purpose?: boolean
    codeHash?: boolean
    attempts?: boolean
    expiresAt?: boolean
    usedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    email?: boolean
    purpose?: boolean
    codeHash?: boolean
    attempts?: boolean
    expiresAt?: boolean
    usedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectScalar = {
    id?: boolean
    email?: boolean
    purpose?: boolean
    codeHash?: boolean
    attempts?: boolean
    expiresAt?: boolean
    usedAt?: boolean
    createdAt?: boolean
  }

  export type EmailOtpOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "email" | "purpose" | "codeHash" | "attempts" | "expiresAt" | "usedAt" | "createdAt", ExtArgs["result"]["emailOtp"]>

  export type $EmailOtpPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EmailOtp"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      email: string
      purpose: string
      codeHash: string
      attempts: number
      expiresAt: Date
      usedAt: Date | null
      createdAt: Date
    }, ExtArgs["result"]["emailOtp"]>
    composites: {}
  }

  type EmailOtpGetPayload<S extends boolean | null | undefined | EmailOtpDefaultArgs> = $Result.GetResult<Prisma.$EmailOtpPayload, S>

  type EmailOtpCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EmailOtpFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EmailOtpCountAggregateInputType | true
    }

  export interface EmailOtpDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EmailOtp'], meta: { name: 'EmailOtp' } }
    /**
     * Find zero or one EmailOtp that matches the filter.
     * @param {EmailOtpFindUniqueArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EmailOtpFindUniqueArgs>(args: SelectSubset<T, EmailOtpFindUniqueArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EmailOtp that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EmailOtpFindUniqueOrThrowArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EmailOtpFindUniqueOrThrowArgs>(args: SelectSubset<T, EmailOtpFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailOtp that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindFirstArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EmailOtpFindFirstArgs>(args?: SelectSubset<T, EmailOtpFindFirstArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailOtp that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindFirstOrThrowArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EmailOtpFindFirstOrThrowArgs>(args?: SelectSubset<T, EmailOtpFindFirstOrThrowArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EmailOtps that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EmailOtps
     * const emailOtps = await prisma.emailOtp.findMany()
     * 
     * // Get first 10 EmailOtps
     * const emailOtps = await prisma.emailOtp.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EmailOtpFindManyArgs>(args?: SelectSubset<T, EmailOtpFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EmailOtp.
     * @param {EmailOtpCreateArgs} args - Arguments to create a EmailOtp.
     * @example
     * // Create one EmailOtp
     * const EmailOtp = await prisma.emailOtp.create({
     *   data: {
     *     // ... data to create a EmailOtp
     *   }
     * })
     * 
     */
    create<T extends EmailOtpCreateArgs>(args: SelectSubset<T, EmailOtpCreateArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EmailOtps.
     * @param {EmailOtpCreateManyArgs} args - Arguments to create many EmailOtps.
     * @example
     * // Create many EmailOtps
     * const emailOtp = await prisma.emailOtp.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EmailOtpCreateManyArgs>(args?: SelectSubset<T, EmailOtpCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EmailOtps and returns the data saved in the database.
     * @param {EmailOtpCreateManyAndReturnArgs} args - Arguments to create many EmailOtps.
     * @example
     * // Create many EmailOtps
     * const emailOtp = await prisma.emailOtp.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EmailOtps and only return the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EmailOtpCreateManyAndReturnArgs>(args?: SelectSubset<T, EmailOtpCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EmailOtp.
     * @param {EmailOtpDeleteArgs} args - Arguments to delete one EmailOtp.
     * @example
     * // Delete one EmailOtp
     * const EmailOtp = await prisma.emailOtp.delete({
     *   where: {
     *     // ... filter to delete one EmailOtp
     *   }
     * })
     * 
     */
    delete<T extends EmailOtpDeleteArgs>(args: SelectSubset<T, EmailOtpDeleteArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EmailOtp.
     * @param {EmailOtpUpdateArgs} args - Arguments to update one EmailOtp.
     * @example
     * // Update one EmailOtp
     * const emailOtp = await prisma.emailOtp.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EmailOtpUpdateArgs>(args: SelectSubset<T, EmailOtpUpdateArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EmailOtps.
     * @param {EmailOtpDeleteManyArgs} args - Arguments to filter EmailOtps to delete.
     * @example
     * // Delete a few EmailOtps
     * const { count } = await prisma.emailOtp.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EmailOtpDeleteManyArgs>(args?: SelectSubset<T, EmailOtpDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailOtps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EmailOtps
     * const emailOtp = await prisma.emailOtp.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EmailOtpUpdateManyArgs>(args: SelectSubset<T, EmailOtpUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailOtps and returns the data updated in the database.
     * @param {EmailOtpUpdateManyAndReturnArgs} args - Arguments to update many EmailOtps.
     * @example
     * // Update many EmailOtps
     * const emailOtp = await prisma.emailOtp.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EmailOtps and only return the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends EmailOtpUpdateManyAndReturnArgs>(args: SelectSubset<T, EmailOtpUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EmailOtp.
     * @param {EmailOtpUpsertArgs} args - Arguments to update or create a EmailOtp.
     * @example
     * // Update or create a EmailOtp
     * const emailOtp = await prisma.emailOtp.upsert({
     *   create: {
     *     // ... data to create a EmailOtp
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EmailOtp we want to update
     *   }
     * })
     */
    upsert<T extends EmailOtpUpsertArgs>(args: SelectSubset<T, EmailOtpUpsertArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EmailOtps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpCountArgs} args - Arguments to filter EmailOtps to count.
     * @example
     * // Count the number of EmailOtps
     * const count = await prisma.emailOtp.count({
     *   where: {
     *     // ... the filter for the EmailOtps we want to count
     *   }
     * })
    **/
    count<T extends EmailOtpCountArgs>(
      args?: Subset<T, EmailOtpCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EmailOtpCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EmailOtp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends EmailOtpAggregateArgs>(args: Subset<T, EmailOtpAggregateArgs>): Prisma.PrismaPromise<GetEmailOtpAggregateType<T>>

    /**
     * Group by EmailOtp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends EmailOtpGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EmailOtpGroupByArgs['orderBy'] }
        : { orderBy?: EmailOtpGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, EmailOtpGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmailOtpGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EmailOtp model
   */
  readonly fields: EmailOtpFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EmailOtp.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EmailOtpClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the EmailOtp model
   */
  interface EmailOtpFieldRefs {
    readonly id: FieldRef<"EmailOtp", 'String'>
    readonly email: FieldRef<"EmailOtp", 'String'>
    readonly purpose: FieldRef<"EmailOtp", 'String'>
    readonly codeHash: FieldRef<"EmailOtp", 'String'>
    readonly attempts: FieldRef<"EmailOtp", 'Int'>
    readonly expiresAt: FieldRef<"EmailOtp", 'DateTime'>
    readonly usedAt: FieldRef<"EmailOtp", 'DateTime'>
    readonly createdAt: FieldRef<"EmailOtp", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EmailOtp findUnique
   */
  export type EmailOtpFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp findUniqueOrThrow
   */
  export type EmailOtpFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp findFirst
   */
  export type EmailOtpFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailOtps.
     */
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp findFirstOrThrow
   */
  export type EmailOtpFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailOtps.
     */
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp findMany
   */
  export type EmailOtpFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter, which EmailOtps to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailOtps.
     */
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp create
   */
  export type EmailOtpCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data needed to create a EmailOtp.
     */
    data: XOR<EmailOtpCreateInput, EmailOtpUncheckedCreateInput>
  }

  /**
   * EmailOtp createMany
   */
  export type EmailOtpCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EmailOtps.
     */
    data: EmailOtpCreateManyInput | EmailOtpCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EmailOtp createManyAndReturn
   */
  export type EmailOtpCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data used to create many EmailOtps.
     */
    data: EmailOtpCreateManyInput | EmailOtpCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EmailOtp update
   */
  export type EmailOtpUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data needed to update a EmailOtp.
     */
    data: XOR<EmailOtpUpdateInput, EmailOtpUncheckedUpdateInput>
    /**
     * Choose, which EmailOtp to update.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp updateMany
   */
  export type EmailOtpUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EmailOtps.
     */
    data: XOR<EmailOtpUpdateManyMutationInput, EmailOtpUncheckedUpdateManyInput>
    /**
     * Filter which EmailOtps to update
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to update.
     */
    limit?: number
  }

  /**
   * EmailOtp updateManyAndReturn
   */
  export type EmailOtpUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data used to update EmailOtps.
     */
    data: XOR<EmailOtpUpdateManyMutationInput, EmailOtpUncheckedUpdateManyInput>
    /**
     * Filter which EmailOtps to update
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to update.
     */
    limit?: number
  }

  /**
   * EmailOtp upsert
   */
  export type EmailOtpUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The filter to search for the EmailOtp to update in case it exists.
     */
    where: EmailOtpWhereUniqueInput
    /**
     * In case the EmailOtp found by the `where` argument doesn't exist, create a new EmailOtp with this data.
     */
    create: XOR<EmailOtpCreateInput, EmailOtpUncheckedCreateInput>
    /**
     * In case the EmailOtp was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EmailOtpUpdateInput, EmailOtpUncheckedUpdateInput>
  }

  /**
   * EmailOtp delete
   */
  export type EmailOtpDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Filter which EmailOtp to delete.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp deleteMany
   */
  export type EmailOtpDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailOtps to delete
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to delete.
     */
    limit?: number
  }

  /**
   * EmailOtp without action
   */
  export type EmailOtpDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const UserScalarFieldEnum: {
    id: 'id',
    email: 'email',
    password: 'password',
    name: 'name',
    role: 'role',
    status: 'status',
    blockedUntil: 'blockedUntil',
    blockReason: 'blockReason',
    codFailCount: 'codFailCount',
    codBlockedUntil: 'codBlockedUntil',
    codBlockReason: 'codBlockReason',
    lastCodFailAt: 'lastCodFailAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    avatar: 'avatar',
    gender: 'gender',
    birthday: 'birthday',
    phoneNumber: 'phoneNumber',
    mustChangePassword: 'mustChangePassword',
    emailVerified: 'emailVerified',
    failedLoginAttempts: 'failedLoginAttempts',
    loginLockedUntil: 'loginLockedUntil',
    lastLoginAt: 'lastLoginAt',
    lastLoginIp: 'lastLoginIp',
    shopId: 'shopId',
    hubId: 'hubId'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const ShopScalarFieldEnum: {
    id: 'id',
    name: 'name',
    logo: 'logo',
    description: 'description',
    ownerId: 'ownerId',
    responseRate: 'responseRate',
    responseTime: 'responseTime',
    status: 'status',
    blockedUntil: 'blockedUntil',
    blockReason: 'blockReason',
    penaltyPoints: 'penaltyPoints',
    lateDispatchCount: 'lateDispatchCount',
    sellerCancelCount: 'sellerCancelCount',
    lostDisputeCount: 'lostDisputeCount',
    penaltyTier: 'penaltyTier',
    flashSaleBlockedUntil: 'flashSaleBlockedUntil',
    lastPenaltyAt: 'lastPenaltyAt',
    email: 'email',
    phoneNumber: 'phoneNumber',
    pickupAddress: 'pickupAddress',
    shippingSettings: 'shippingSettings',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ShopScalarFieldEnum = (typeof ShopScalarFieldEnum)[keyof typeof ShopScalarFieldEnum]


  export const ShopPenaltyRecordScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    points: 'points',
    reasonType: 'reasonType',
    orderId: 'orderId',
    description: 'description',
    actor: 'actor',
    createdAt: 'createdAt'
  };

  export type ShopPenaltyRecordScalarFieldEnum = (typeof ShopPenaltyRecordScalarFieldEnum)[keyof typeof ShopPenaltyRecordScalarFieldEnum]


  export const ShopFollowScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    shopId: 'shopId',
    createdAt: 'createdAt'
  };

  export type ShopFollowScalarFieldEnum = (typeof ShopFollowScalarFieldEnum)[keyof typeof ShopFollowScalarFieldEnum]


  export const AuditLogScalarFieldEnum: {
    id: 'id',
    timestamp: 'timestamp',
    user: 'user',
    action: 'action',
    module: 'module',
    actionType: 'actionType',
    targetId: 'targetId',
    targetName: 'targetName',
    ipAddress: 'ipAddress',
    metadata: 'metadata'
  };

  export type AuditLogScalarFieldEnum = (typeof AuditLogScalarFieldEnum)[keyof typeof AuditLogScalarFieldEnum]


  export const UserAddressScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    name: 'name',
    phone: 'phone',
    region: 'region',
    details: 'details',
    isDefault: 'isDefault',
    lat: 'lat',
    lng: 'lng',
    ghnDistrictId: 'ghnDistrictId',
    ghnWardCode: 'ghnWardCode',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type UserAddressScalarFieldEnum = (typeof UserAddressScalarFieldEnum)[keyof typeof UserAddressScalarFieldEnum]


  export const ShopUpdateRequestScalarFieldEnum: {
    id: 'id',
    shopId: 'shopId',
    oldData: 'oldData',
    newData: 'newData',
    reason: 'reason',
    status: 'status',
    rejectionReason: 'rejectionReason',
    reviewedBy: 'reviewedBy',
    reviewedAt: 'reviewedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type ShopUpdateRequestScalarFieldEnum = (typeof ShopUpdateRequestScalarFieldEnum)[keyof typeof ShopUpdateRequestScalarFieldEnum]


  export const EmailOtpScalarFieldEnum: {
    id: 'id',
    email: 'email',
    purpose: 'purpose',
    codeHash: 'codeHash',
    attempts: 'attempts',
    expiresAt: 'expiresAt',
    usedAt: 'usedAt',
    createdAt: 'createdAt'
  };

  export type EmailOtpScalarFieldEnum = (typeof EmailOtpScalarFieldEnum)[keyof typeof EmailOtpScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    
  /**
   * Deep Input Types
   */


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: StringFilter<"User"> | string
    email?: StringFilter<"User"> | string
    password?: StringFilter<"User"> | string
    name?: StringFilter<"User"> | string
    role?: StringFilter<"User"> | string
    status?: StringFilter<"User"> | string
    blockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    blockReason?: StringNullableFilter<"User"> | string | null
    codFailCount?: IntFilter<"User"> | number
    codBlockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    codBlockReason?: StringNullableFilter<"User"> | string | null
    lastCodFailAt?: DateTimeNullableFilter<"User"> | Date | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    avatar?: StringNullableFilter<"User"> | string | null
    gender?: StringNullableFilter<"User"> | string | null
    birthday?: StringNullableFilter<"User"> | string | null
    phoneNumber?: StringNullableFilter<"User"> | string | null
    mustChangePassword?: BoolFilter<"User"> | boolean
    emailVerified?: BoolFilter<"User"> | boolean
    failedLoginAttempts?: IntFilter<"User"> | number
    loginLockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginAt?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginIp?: StringNullableFilter<"User"> | string | null
    shopId?: StringNullableFilter<"User"> | string | null
    hubId?: StringNullableFilter<"User"> | string | null
    shop?: XOR<ShopNullableScalarRelationFilter, ShopWhereInput> | null
    ownedShop?: XOR<ShopNullableScalarRelationFilter, ShopWhereInput> | null
    follows?: ShopFollowListRelationFilter
    addresses?: UserAddressListRelationFilter
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrderInput | SortOrder
    blockReason?: SortOrderInput | SortOrder
    codFailCount?: SortOrder
    codBlockedUntil?: SortOrderInput | SortOrder
    codBlockReason?: SortOrderInput | SortOrder
    lastCodFailAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    avatar?: SortOrderInput | SortOrder
    gender?: SortOrderInput | SortOrder
    birthday?: SortOrderInput | SortOrder
    phoneNumber?: SortOrderInput | SortOrder
    mustChangePassword?: SortOrder
    emailVerified?: SortOrder
    failedLoginAttempts?: SortOrder
    loginLockedUntil?: SortOrderInput | SortOrder
    lastLoginAt?: SortOrderInput | SortOrder
    lastLoginIp?: SortOrderInput | SortOrder
    shopId?: SortOrderInput | SortOrder
    hubId?: SortOrderInput | SortOrder
    shop?: ShopOrderByWithRelationInput
    ownedShop?: ShopOrderByWithRelationInput
    follows?: ShopFollowOrderByRelationAggregateInput
    addresses?: UserAddressOrderByRelationAggregateInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    email?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    password?: StringFilter<"User"> | string
    name?: StringFilter<"User"> | string
    role?: StringFilter<"User"> | string
    status?: StringFilter<"User"> | string
    blockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    blockReason?: StringNullableFilter<"User"> | string | null
    codFailCount?: IntFilter<"User"> | number
    codBlockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    codBlockReason?: StringNullableFilter<"User"> | string | null
    lastCodFailAt?: DateTimeNullableFilter<"User"> | Date | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    avatar?: StringNullableFilter<"User"> | string | null
    gender?: StringNullableFilter<"User"> | string | null
    birthday?: StringNullableFilter<"User"> | string | null
    phoneNumber?: StringNullableFilter<"User"> | string | null
    mustChangePassword?: BoolFilter<"User"> | boolean
    emailVerified?: BoolFilter<"User"> | boolean
    failedLoginAttempts?: IntFilter<"User"> | number
    loginLockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginAt?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginIp?: StringNullableFilter<"User"> | string | null
    shopId?: StringNullableFilter<"User"> | string | null
    hubId?: StringNullableFilter<"User"> | string | null
    shop?: XOR<ShopNullableScalarRelationFilter, ShopWhereInput> | null
    ownedShop?: XOR<ShopNullableScalarRelationFilter, ShopWhereInput> | null
    follows?: ShopFollowListRelationFilter
    addresses?: UserAddressListRelationFilter
  }, "id" | "email">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrderInput | SortOrder
    blockReason?: SortOrderInput | SortOrder
    codFailCount?: SortOrder
    codBlockedUntil?: SortOrderInput | SortOrder
    codBlockReason?: SortOrderInput | SortOrder
    lastCodFailAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    avatar?: SortOrderInput | SortOrder
    gender?: SortOrderInput | SortOrder
    birthday?: SortOrderInput | SortOrder
    phoneNumber?: SortOrderInput | SortOrder
    mustChangePassword?: SortOrder
    emailVerified?: SortOrder
    failedLoginAttempts?: SortOrder
    loginLockedUntil?: SortOrderInput | SortOrder
    lastLoginAt?: SortOrderInput | SortOrder
    lastLoginIp?: SortOrderInput | SortOrder
    shopId?: SortOrderInput | SortOrder
    hubId?: SortOrderInput | SortOrder
    _count?: UserCountOrderByAggregateInput
    _avg?: UserAvgOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
    _sum?: UserSumOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"User"> | string
    email?: StringWithAggregatesFilter<"User"> | string
    password?: StringWithAggregatesFilter<"User"> | string
    name?: StringWithAggregatesFilter<"User"> | string
    role?: StringWithAggregatesFilter<"User"> | string
    status?: StringWithAggregatesFilter<"User"> | string
    blockedUntil?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    blockReason?: StringNullableWithAggregatesFilter<"User"> | string | null
    codFailCount?: IntWithAggregatesFilter<"User"> | number
    codBlockedUntil?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    codBlockReason?: StringNullableWithAggregatesFilter<"User"> | string | null
    lastCodFailAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    avatar?: StringNullableWithAggregatesFilter<"User"> | string | null
    gender?: StringNullableWithAggregatesFilter<"User"> | string | null
    birthday?: StringNullableWithAggregatesFilter<"User"> | string | null
    phoneNumber?: StringNullableWithAggregatesFilter<"User"> | string | null
    mustChangePassword?: BoolWithAggregatesFilter<"User"> | boolean
    emailVerified?: BoolWithAggregatesFilter<"User"> | boolean
    failedLoginAttempts?: IntWithAggregatesFilter<"User"> | number
    loginLockedUntil?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    lastLoginAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    lastLoginIp?: StringNullableWithAggregatesFilter<"User"> | string | null
    shopId?: StringNullableWithAggregatesFilter<"User"> | string | null
    hubId?: StringNullableWithAggregatesFilter<"User"> | string | null
  }

  export type ShopWhereInput = {
    AND?: ShopWhereInput | ShopWhereInput[]
    OR?: ShopWhereInput[]
    NOT?: ShopWhereInput | ShopWhereInput[]
    id?: StringFilter<"Shop"> | string
    name?: StringFilter<"Shop"> | string
    logo?: StringNullableFilter<"Shop"> | string | null
    description?: StringNullableFilter<"Shop"> | string | null
    ownerId?: StringFilter<"Shop"> | string
    responseRate?: IntFilter<"Shop"> | number
    responseTime?: StringFilter<"Shop"> | string
    status?: StringFilter<"Shop"> | string
    blockedUntil?: DateTimeNullableFilter<"Shop"> | Date | string | null
    blockReason?: StringNullableFilter<"Shop"> | string | null
    penaltyPoints?: IntFilter<"Shop"> | number
    lateDispatchCount?: IntFilter<"Shop"> | number
    sellerCancelCount?: IntFilter<"Shop"> | number
    lostDisputeCount?: IntFilter<"Shop"> | number
    penaltyTier?: StringFilter<"Shop"> | string
    flashSaleBlockedUntil?: DateTimeNullableFilter<"Shop"> | Date | string | null
    lastPenaltyAt?: DateTimeNullableFilter<"Shop"> | Date | string | null
    email?: StringNullableFilter<"Shop"> | string | null
    phoneNumber?: StringNullableFilter<"Shop"> | string | null
    pickupAddress?: StringNullableFilter<"Shop"> | string | null
    shippingSettings?: StringNullableFilter<"Shop"> | string | null
    createdAt?: DateTimeFilter<"Shop"> | Date | string
    updatedAt?: DateTimeFilter<"Shop"> | Date | string
    owner?: XOR<UserScalarRelationFilter, UserWhereInput>
    staff?: UserListRelationFilter
    followers?: ShopFollowListRelationFilter
    updateRequests?: ShopUpdateRequestListRelationFilter
    penaltyRecords?: ShopPenaltyRecordListRelationFilter
  }

  export type ShopOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    logo?: SortOrderInput | SortOrder
    description?: SortOrderInput | SortOrder
    ownerId?: SortOrder
    responseRate?: SortOrder
    responseTime?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrderInput | SortOrder
    blockReason?: SortOrderInput | SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
    penaltyTier?: SortOrder
    flashSaleBlockedUntil?: SortOrderInput | SortOrder
    lastPenaltyAt?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    phoneNumber?: SortOrderInput | SortOrder
    pickupAddress?: SortOrderInput | SortOrder
    shippingSettings?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    owner?: UserOrderByWithRelationInput
    staff?: UserOrderByRelationAggregateInput
    followers?: ShopFollowOrderByRelationAggregateInput
    updateRequests?: ShopUpdateRequestOrderByRelationAggregateInput
    penaltyRecords?: ShopPenaltyRecordOrderByRelationAggregateInput
  }

  export type ShopWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    ownerId?: string
    AND?: ShopWhereInput | ShopWhereInput[]
    OR?: ShopWhereInput[]
    NOT?: ShopWhereInput | ShopWhereInput[]
    name?: StringFilter<"Shop"> | string
    logo?: StringNullableFilter<"Shop"> | string | null
    description?: StringNullableFilter<"Shop"> | string | null
    responseRate?: IntFilter<"Shop"> | number
    responseTime?: StringFilter<"Shop"> | string
    status?: StringFilter<"Shop"> | string
    blockedUntil?: DateTimeNullableFilter<"Shop"> | Date | string | null
    blockReason?: StringNullableFilter<"Shop"> | string | null
    penaltyPoints?: IntFilter<"Shop"> | number
    lateDispatchCount?: IntFilter<"Shop"> | number
    sellerCancelCount?: IntFilter<"Shop"> | number
    lostDisputeCount?: IntFilter<"Shop"> | number
    penaltyTier?: StringFilter<"Shop"> | string
    flashSaleBlockedUntil?: DateTimeNullableFilter<"Shop"> | Date | string | null
    lastPenaltyAt?: DateTimeNullableFilter<"Shop"> | Date | string | null
    email?: StringNullableFilter<"Shop"> | string | null
    phoneNumber?: StringNullableFilter<"Shop"> | string | null
    pickupAddress?: StringNullableFilter<"Shop"> | string | null
    shippingSettings?: StringNullableFilter<"Shop"> | string | null
    createdAt?: DateTimeFilter<"Shop"> | Date | string
    updatedAt?: DateTimeFilter<"Shop"> | Date | string
    owner?: XOR<UserScalarRelationFilter, UserWhereInput>
    staff?: UserListRelationFilter
    followers?: ShopFollowListRelationFilter
    updateRequests?: ShopUpdateRequestListRelationFilter
    penaltyRecords?: ShopPenaltyRecordListRelationFilter
  }, "id" | "ownerId">

  export type ShopOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    logo?: SortOrderInput | SortOrder
    description?: SortOrderInput | SortOrder
    ownerId?: SortOrder
    responseRate?: SortOrder
    responseTime?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrderInput | SortOrder
    blockReason?: SortOrderInput | SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
    penaltyTier?: SortOrder
    flashSaleBlockedUntil?: SortOrderInput | SortOrder
    lastPenaltyAt?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    phoneNumber?: SortOrderInput | SortOrder
    pickupAddress?: SortOrderInput | SortOrder
    shippingSettings?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ShopCountOrderByAggregateInput
    _avg?: ShopAvgOrderByAggregateInput
    _max?: ShopMaxOrderByAggregateInput
    _min?: ShopMinOrderByAggregateInput
    _sum?: ShopSumOrderByAggregateInput
  }

  export type ShopScalarWhereWithAggregatesInput = {
    AND?: ShopScalarWhereWithAggregatesInput | ShopScalarWhereWithAggregatesInput[]
    OR?: ShopScalarWhereWithAggregatesInput[]
    NOT?: ShopScalarWhereWithAggregatesInput | ShopScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Shop"> | string
    name?: StringWithAggregatesFilter<"Shop"> | string
    logo?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    description?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    ownerId?: StringWithAggregatesFilter<"Shop"> | string
    responseRate?: IntWithAggregatesFilter<"Shop"> | number
    responseTime?: StringWithAggregatesFilter<"Shop"> | string
    status?: StringWithAggregatesFilter<"Shop"> | string
    blockedUntil?: DateTimeNullableWithAggregatesFilter<"Shop"> | Date | string | null
    blockReason?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    penaltyPoints?: IntWithAggregatesFilter<"Shop"> | number
    lateDispatchCount?: IntWithAggregatesFilter<"Shop"> | number
    sellerCancelCount?: IntWithAggregatesFilter<"Shop"> | number
    lostDisputeCount?: IntWithAggregatesFilter<"Shop"> | number
    penaltyTier?: StringWithAggregatesFilter<"Shop"> | string
    flashSaleBlockedUntil?: DateTimeNullableWithAggregatesFilter<"Shop"> | Date | string | null
    lastPenaltyAt?: DateTimeNullableWithAggregatesFilter<"Shop"> | Date | string | null
    email?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    phoneNumber?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    pickupAddress?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    shippingSettings?: StringNullableWithAggregatesFilter<"Shop"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Shop"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"Shop"> | Date | string
  }

  export type ShopPenaltyRecordWhereInput = {
    AND?: ShopPenaltyRecordWhereInput | ShopPenaltyRecordWhereInput[]
    OR?: ShopPenaltyRecordWhereInput[]
    NOT?: ShopPenaltyRecordWhereInput | ShopPenaltyRecordWhereInput[]
    id?: StringFilter<"ShopPenaltyRecord"> | string
    shopId?: StringFilter<"ShopPenaltyRecord"> | string
    points?: IntFilter<"ShopPenaltyRecord"> | number
    reasonType?: StringFilter<"ShopPenaltyRecord"> | string
    orderId?: StringNullableFilter<"ShopPenaltyRecord"> | string | null
    description?: StringFilter<"ShopPenaltyRecord"> | string
    actor?: StringFilter<"ShopPenaltyRecord"> | string
    createdAt?: DateTimeFilter<"ShopPenaltyRecord"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type ShopPenaltyRecordOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    points?: SortOrder
    reasonType?: SortOrder
    orderId?: SortOrderInput | SortOrder
    description?: SortOrder
    actor?: SortOrder
    createdAt?: SortOrder
    shop?: ShopOrderByWithRelationInput
  }

  export type ShopPenaltyRecordWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ShopPenaltyRecordWhereInput | ShopPenaltyRecordWhereInput[]
    OR?: ShopPenaltyRecordWhereInput[]
    NOT?: ShopPenaltyRecordWhereInput | ShopPenaltyRecordWhereInput[]
    shopId?: StringFilter<"ShopPenaltyRecord"> | string
    points?: IntFilter<"ShopPenaltyRecord"> | number
    reasonType?: StringFilter<"ShopPenaltyRecord"> | string
    orderId?: StringNullableFilter<"ShopPenaltyRecord"> | string | null
    description?: StringFilter<"ShopPenaltyRecord"> | string
    actor?: StringFilter<"ShopPenaltyRecord"> | string
    createdAt?: DateTimeFilter<"ShopPenaltyRecord"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id">

  export type ShopPenaltyRecordOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    points?: SortOrder
    reasonType?: SortOrder
    orderId?: SortOrderInput | SortOrder
    description?: SortOrder
    actor?: SortOrder
    createdAt?: SortOrder
    _count?: ShopPenaltyRecordCountOrderByAggregateInput
    _avg?: ShopPenaltyRecordAvgOrderByAggregateInput
    _max?: ShopPenaltyRecordMaxOrderByAggregateInput
    _min?: ShopPenaltyRecordMinOrderByAggregateInput
    _sum?: ShopPenaltyRecordSumOrderByAggregateInput
  }

  export type ShopPenaltyRecordScalarWhereWithAggregatesInput = {
    AND?: ShopPenaltyRecordScalarWhereWithAggregatesInput | ShopPenaltyRecordScalarWhereWithAggregatesInput[]
    OR?: ShopPenaltyRecordScalarWhereWithAggregatesInput[]
    NOT?: ShopPenaltyRecordScalarWhereWithAggregatesInput | ShopPenaltyRecordScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ShopPenaltyRecord"> | string
    shopId?: StringWithAggregatesFilter<"ShopPenaltyRecord"> | string
    points?: IntWithAggregatesFilter<"ShopPenaltyRecord"> | number
    reasonType?: StringWithAggregatesFilter<"ShopPenaltyRecord"> | string
    orderId?: StringNullableWithAggregatesFilter<"ShopPenaltyRecord"> | string | null
    description?: StringWithAggregatesFilter<"ShopPenaltyRecord"> | string
    actor?: StringWithAggregatesFilter<"ShopPenaltyRecord"> | string
    createdAt?: DateTimeWithAggregatesFilter<"ShopPenaltyRecord"> | Date | string
  }

  export type ShopFollowWhereInput = {
    AND?: ShopFollowWhereInput | ShopFollowWhereInput[]
    OR?: ShopFollowWhereInput[]
    NOT?: ShopFollowWhereInput | ShopFollowWhereInput[]
    id?: StringFilter<"ShopFollow"> | string
    userId?: StringFilter<"ShopFollow"> | string
    shopId?: StringFilter<"ShopFollow"> | string
    createdAt?: DateTimeFilter<"ShopFollow"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type ShopFollowOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    shopId?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
    shop?: ShopOrderByWithRelationInput
  }

  export type ShopFollowWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_shopId?: ShopFollowUserIdShopIdCompoundUniqueInput
    AND?: ShopFollowWhereInput | ShopFollowWhereInput[]
    OR?: ShopFollowWhereInput[]
    NOT?: ShopFollowWhereInput | ShopFollowWhereInput[]
    userId?: StringFilter<"ShopFollow"> | string
    shopId?: StringFilter<"ShopFollow"> | string
    createdAt?: DateTimeFilter<"ShopFollow"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id" | "userId_shopId">

  export type ShopFollowOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    shopId?: SortOrder
    createdAt?: SortOrder
    _count?: ShopFollowCountOrderByAggregateInput
    _max?: ShopFollowMaxOrderByAggregateInput
    _min?: ShopFollowMinOrderByAggregateInput
  }

  export type ShopFollowScalarWhereWithAggregatesInput = {
    AND?: ShopFollowScalarWhereWithAggregatesInput | ShopFollowScalarWhereWithAggregatesInput[]
    OR?: ShopFollowScalarWhereWithAggregatesInput[]
    NOT?: ShopFollowScalarWhereWithAggregatesInput | ShopFollowScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ShopFollow"> | string
    userId?: StringWithAggregatesFilter<"ShopFollow"> | string
    shopId?: StringWithAggregatesFilter<"ShopFollow"> | string
    createdAt?: DateTimeWithAggregatesFilter<"ShopFollow"> | Date | string
  }

  export type AuditLogWhereInput = {
    AND?: AuditLogWhereInput | AuditLogWhereInput[]
    OR?: AuditLogWhereInput[]
    NOT?: AuditLogWhereInput | AuditLogWhereInput[]
    id?: StringFilter<"AuditLog"> | string
    timestamp?: DateTimeFilter<"AuditLog"> | Date | string
    user?: StringFilter<"AuditLog"> | string
    action?: StringFilter<"AuditLog"> | string
    module?: StringNullableFilter<"AuditLog"> | string | null
    actionType?: StringNullableFilter<"AuditLog"> | string | null
    targetId?: StringNullableFilter<"AuditLog"> | string | null
    targetName?: StringNullableFilter<"AuditLog"> | string | null
    ipAddress?: StringNullableFilter<"AuditLog"> | string | null
    metadata?: StringNullableFilter<"AuditLog"> | string | null
  }

  export type AuditLogOrderByWithRelationInput = {
    id?: SortOrder
    timestamp?: SortOrder
    user?: SortOrder
    action?: SortOrder
    module?: SortOrderInput | SortOrder
    actionType?: SortOrderInput | SortOrder
    targetId?: SortOrderInput | SortOrder
    targetName?: SortOrderInput | SortOrder
    ipAddress?: SortOrderInput | SortOrder
    metadata?: SortOrderInput | SortOrder
  }

  export type AuditLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AuditLogWhereInput | AuditLogWhereInput[]
    OR?: AuditLogWhereInput[]
    NOT?: AuditLogWhereInput | AuditLogWhereInput[]
    timestamp?: DateTimeFilter<"AuditLog"> | Date | string
    user?: StringFilter<"AuditLog"> | string
    action?: StringFilter<"AuditLog"> | string
    module?: StringNullableFilter<"AuditLog"> | string | null
    actionType?: StringNullableFilter<"AuditLog"> | string | null
    targetId?: StringNullableFilter<"AuditLog"> | string | null
    targetName?: StringNullableFilter<"AuditLog"> | string | null
    ipAddress?: StringNullableFilter<"AuditLog"> | string | null
    metadata?: StringNullableFilter<"AuditLog"> | string | null
  }, "id">

  export type AuditLogOrderByWithAggregationInput = {
    id?: SortOrder
    timestamp?: SortOrder
    user?: SortOrder
    action?: SortOrder
    module?: SortOrderInput | SortOrder
    actionType?: SortOrderInput | SortOrder
    targetId?: SortOrderInput | SortOrder
    targetName?: SortOrderInput | SortOrder
    ipAddress?: SortOrderInput | SortOrder
    metadata?: SortOrderInput | SortOrder
    _count?: AuditLogCountOrderByAggregateInput
    _max?: AuditLogMaxOrderByAggregateInput
    _min?: AuditLogMinOrderByAggregateInput
  }

  export type AuditLogScalarWhereWithAggregatesInput = {
    AND?: AuditLogScalarWhereWithAggregatesInput | AuditLogScalarWhereWithAggregatesInput[]
    OR?: AuditLogScalarWhereWithAggregatesInput[]
    NOT?: AuditLogScalarWhereWithAggregatesInput | AuditLogScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"AuditLog"> | string
    timestamp?: DateTimeWithAggregatesFilter<"AuditLog"> | Date | string
    user?: StringWithAggregatesFilter<"AuditLog"> | string
    action?: StringWithAggregatesFilter<"AuditLog"> | string
    module?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
    actionType?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
    targetId?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
    targetName?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
    ipAddress?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
    metadata?: StringNullableWithAggregatesFilter<"AuditLog"> | string | null
  }

  export type UserAddressWhereInput = {
    AND?: UserAddressWhereInput | UserAddressWhereInput[]
    OR?: UserAddressWhereInput[]
    NOT?: UserAddressWhereInput | UserAddressWhereInput[]
    id?: StringFilter<"UserAddress"> | string
    userId?: StringFilter<"UserAddress"> | string
    name?: StringFilter<"UserAddress"> | string
    phone?: StringFilter<"UserAddress"> | string
    region?: StringFilter<"UserAddress"> | string
    details?: StringFilter<"UserAddress"> | string
    isDefault?: BoolFilter<"UserAddress"> | boolean
    lat?: FloatNullableFilter<"UserAddress"> | number | null
    lng?: FloatNullableFilter<"UserAddress"> | number | null
    ghnDistrictId?: IntNullableFilter<"UserAddress"> | number | null
    ghnWardCode?: StringNullableFilter<"UserAddress"> | string | null
    createdAt?: DateTimeFilter<"UserAddress"> | Date | string
    updatedAt?: DateTimeFilter<"UserAddress"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type UserAddressOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    phone?: SortOrder
    region?: SortOrder
    details?: SortOrder
    isDefault?: SortOrder
    lat?: SortOrderInput | SortOrder
    lng?: SortOrderInput | SortOrder
    ghnDistrictId?: SortOrderInput | SortOrder
    ghnWardCode?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type UserAddressWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: UserAddressWhereInput | UserAddressWhereInput[]
    OR?: UserAddressWhereInput[]
    NOT?: UserAddressWhereInput | UserAddressWhereInput[]
    userId?: StringFilter<"UserAddress"> | string
    name?: StringFilter<"UserAddress"> | string
    phone?: StringFilter<"UserAddress"> | string
    region?: StringFilter<"UserAddress"> | string
    details?: StringFilter<"UserAddress"> | string
    isDefault?: BoolFilter<"UserAddress"> | boolean
    lat?: FloatNullableFilter<"UserAddress"> | number | null
    lng?: FloatNullableFilter<"UserAddress"> | number | null
    ghnDistrictId?: IntNullableFilter<"UserAddress"> | number | null
    ghnWardCode?: StringNullableFilter<"UserAddress"> | string | null
    createdAt?: DateTimeFilter<"UserAddress"> | Date | string
    updatedAt?: DateTimeFilter<"UserAddress"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type UserAddressOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    phone?: SortOrder
    region?: SortOrder
    details?: SortOrder
    isDefault?: SortOrder
    lat?: SortOrderInput | SortOrder
    lng?: SortOrderInput | SortOrder
    ghnDistrictId?: SortOrderInput | SortOrder
    ghnWardCode?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: UserAddressCountOrderByAggregateInput
    _avg?: UserAddressAvgOrderByAggregateInput
    _max?: UserAddressMaxOrderByAggregateInput
    _min?: UserAddressMinOrderByAggregateInput
    _sum?: UserAddressSumOrderByAggregateInput
  }

  export type UserAddressScalarWhereWithAggregatesInput = {
    AND?: UserAddressScalarWhereWithAggregatesInput | UserAddressScalarWhereWithAggregatesInput[]
    OR?: UserAddressScalarWhereWithAggregatesInput[]
    NOT?: UserAddressScalarWhereWithAggregatesInput | UserAddressScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"UserAddress"> | string
    userId?: StringWithAggregatesFilter<"UserAddress"> | string
    name?: StringWithAggregatesFilter<"UserAddress"> | string
    phone?: StringWithAggregatesFilter<"UserAddress"> | string
    region?: StringWithAggregatesFilter<"UserAddress"> | string
    details?: StringWithAggregatesFilter<"UserAddress"> | string
    isDefault?: BoolWithAggregatesFilter<"UserAddress"> | boolean
    lat?: FloatNullableWithAggregatesFilter<"UserAddress"> | number | null
    lng?: FloatNullableWithAggregatesFilter<"UserAddress"> | number | null
    ghnDistrictId?: IntNullableWithAggregatesFilter<"UserAddress"> | number | null
    ghnWardCode?: StringNullableWithAggregatesFilter<"UserAddress"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"UserAddress"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"UserAddress"> | Date | string
  }

  export type ShopUpdateRequestWhereInput = {
    AND?: ShopUpdateRequestWhereInput | ShopUpdateRequestWhereInput[]
    OR?: ShopUpdateRequestWhereInput[]
    NOT?: ShopUpdateRequestWhereInput | ShopUpdateRequestWhereInput[]
    id?: StringFilter<"ShopUpdateRequest"> | string
    shopId?: StringFilter<"ShopUpdateRequest"> | string
    oldData?: JsonFilter<"ShopUpdateRequest">
    newData?: JsonFilter<"ShopUpdateRequest">
    reason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    status?: StringFilter<"ShopUpdateRequest"> | string
    rejectionReason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedBy?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedAt?: DateTimeNullableFilter<"ShopUpdateRequest"> | Date | string | null
    createdAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
    updatedAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }

  export type ShopUpdateRequestOrderByWithRelationInput = {
    id?: SortOrder
    shopId?: SortOrder
    oldData?: SortOrder
    newData?: SortOrder
    reason?: SortOrderInput | SortOrder
    status?: SortOrder
    rejectionReason?: SortOrderInput | SortOrder
    reviewedBy?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    shop?: ShopOrderByWithRelationInput
  }

  export type ShopUpdateRequestWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ShopUpdateRequestWhereInput | ShopUpdateRequestWhereInput[]
    OR?: ShopUpdateRequestWhereInput[]
    NOT?: ShopUpdateRequestWhereInput | ShopUpdateRequestWhereInput[]
    shopId?: StringFilter<"ShopUpdateRequest"> | string
    oldData?: JsonFilter<"ShopUpdateRequest">
    newData?: JsonFilter<"ShopUpdateRequest">
    reason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    status?: StringFilter<"ShopUpdateRequest"> | string
    rejectionReason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedBy?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedAt?: DateTimeNullableFilter<"ShopUpdateRequest"> | Date | string | null
    createdAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
    updatedAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
    shop?: XOR<ShopScalarRelationFilter, ShopWhereInput>
  }, "id">

  export type ShopUpdateRequestOrderByWithAggregationInput = {
    id?: SortOrder
    shopId?: SortOrder
    oldData?: SortOrder
    newData?: SortOrder
    reason?: SortOrderInput | SortOrder
    status?: SortOrder
    rejectionReason?: SortOrderInput | SortOrder
    reviewedBy?: SortOrderInput | SortOrder
    reviewedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: ShopUpdateRequestCountOrderByAggregateInput
    _max?: ShopUpdateRequestMaxOrderByAggregateInput
    _min?: ShopUpdateRequestMinOrderByAggregateInput
  }

  export type ShopUpdateRequestScalarWhereWithAggregatesInput = {
    AND?: ShopUpdateRequestScalarWhereWithAggregatesInput | ShopUpdateRequestScalarWhereWithAggregatesInput[]
    OR?: ShopUpdateRequestScalarWhereWithAggregatesInput[]
    NOT?: ShopUpdateRequestScalarWhereWithAggregatesInput | ShopUpdateRequestScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"ShopUpdateRequest"> | string
    shopId?: StringWithAggregatesFilter<"ShopUpdateRequest"> | string
    oldData?: JsonWithAggregatesFilter<"ShopUpdateRequest">
    newData?: JsonWithAggregatesFilter<"ShopUpdateRequest">
    reason?: StringNullableWithAggregatesFilter<"ShopUpdateRequest"> | string | null
    status?: StringWithAggregatesFilter<"ShopUpdateRequest"> | string
    rejectionReason?: StringNullableWithAggregatesFilter<"ShopUpdateRequest"> | string | null
    reviewedBy?: StringNullableWithAggregatesFilter<"ShopUpdateRequest"> | string | null
    reviewedAt?: DateTimeNullableWithAggregatesFilter<"ShopUpdateRequest"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ShopUpdateRequest"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"ShopUpdateRequest"> | Date | string
  }

  export type EmailOtpWhereInput = {
    AND?: EmailOtpWhereInput | EmailOtpWhereInput[]
    OR?: EmailOtpWhereInput[]
    NOT?: EmailOtpWhereInput | EmailOtpWhereInput[]
    id?: StringFilter<"EmailOtp"> | string
    email?: StringFilter<"EmailOtp"> | string
    purpose?: StringFilter<"EmailOtp"> | string
    codeHash?: StringFilter<"EmailOtp"> | string
    attempts?: IntFilter<"EmailOtp"> | number
    expiresAt?: DateTimeFilter<"EmailOtp"> | Date | string
    usedAt?: DateTimeNullableFilter<"EmailOtp"> | Date | string | null
    createdAt?: DateTimeFilter<"EmailOtp"> | Date | string
  }

  export type EmailOtpOrderByWithRelationInput = {
    id?: SortOrder
    email?: SortOrder
    purpose?: SortOrder
    codeHash?: SortOrder
    attempts?: SortOrder
    expiresAt?: SortOrder
    usedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: EmailOtpWhereInput | EmailOtpWhereInput[]
    OR?: EmailOtpWhereInput[]
    NOT?: EmailOtpWhereInput | EmailOtpWhereInput[]
    email?: StringFilter<"EmailOtp"> | string
    purpose?: StringFilter<"EmailOtp"> | string
    codeHash?: StringFilter<"EmailOtp"> | string
    attempts?: IntFilter<"EmailOtp"> | number
    expiresAt?: DateTimeFilter<"EmailOtp"> | Date | string
    usedAt?: DateTimeNullableFilter<"EmailOtp"> | Date | string | null
    createdAt?: DateTimeFilter<"EmailOtp"> | Date | string
  }, "id">

  export type EmailOtpOrderByWithAggregationInput = {
    id?: SortOrder
    email?: SortOrder
    purpose?: SortOrder
    codeHash?: SortOrder
    attempts?: SortOrder
    expiresAt?: SortOrder
    usedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: EmailOtpCountOrderByAggregateInput
    _avg?: EmailOtpAvgOrderByAggregateInput
    _max?: EmailOtpMaxOrderByAggregateInput
    _min?: EmailOtpMinOrderByAggregateInput
    _sum?: EmailOtpSumOrderByAggregateInput
  }

  export type EmailOtpScalarWhereWithAggregatesInput = {
    AND?: EmailOtpScalarWhereWithAggregatesInput | EmailOtpScalarWhereWithAggregatesInput[]
    OR?: EmailOtpScalarWhereWithAggregatesInput[]
    NOT?: EmailOtpScalarWhereWithAggregatesInput | EmailOtpScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"EmailOtp"> | string
    email?: StringWithAggregatesFilter<"EmailOtp"> | string
    purpose?: StringWithAggregatesFilter<"EmailOtp"> | string
    codeHash?: StringWithAggregatesFilter<"EmailOtp"> | string
    attempts?: IntWithAggregatesFilter<"EmailOtp"> | number
    expiresAt?: DateTimeWithAggregatesFilter<"EmailOtp"> | Date | string
    usedAt?: DateTimeNullableWithAggregatesFilter<"EmailOtp"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"EmailOtp"> | Date | string
  }

  export type UserCreateInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    shop?: ShopCreateNestedOneWithoutStaffInput
    ownedShop?: ShopCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowCreateNestedManyWithoutUserInput
    addresses?: UserAddressCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    shopId?: string | null
    hubId?: string | null
    ownedShop?: ShopUncheckedCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowUncheckedCreateNestedManyWithoutUserInput
    addresses?: UserAddressUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    shop?: ShopUpdateOneWithoutStaffNestedInput
    ownedShop?: ShopUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    shopId?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    ownedShop?: ShopUncheckedUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUncheckedUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateManyInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    shopId?: string | null
    hubId?: string | null
  }

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    shopId?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ShopCreateInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    owner: UserCreateNestedOneWithoutOwnedShopInput
    staff?: UserCreateNestedManyWithoutShopInput
    followers?: ShopFollowCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserUncheckedCreateNestedManyWithoutShopInput
    followers?: ShopFollowUncheckedCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    owner?: UserUpdateOneRequiredWithoutOwnedShopNestedInput
    staff?: UserUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUncheckedUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUncheckedUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopCreateManyInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordCreateInput = {
    id?: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
    shop: ShopCreateNestedOneWithoutPenaltyRecordsInput
  }

  export type ShopPenaltyRecordUncheckedCreateInput = {
    id?: string
    shopId: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
  }

  export type ShopPenaltyRecordUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutPenaltyRecordsNestedInput
  }

  export type ShopPenaltyRecordUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordCreateManyInput = {
    id?: string
    shopId: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
  }

  export type ShopPenaltyRecordUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopFollowCreateInput = {
    id?: string
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutFollowsInput
    shop: ShopCreateNestedOneWithoutFollowersInput
  }

  export type ShopFollowUncheckedCreateInput = {
    id?: string
    userId: string
    shopId: string
    createdAt?: Date | string
  }

  export type ShopFollowUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutFollowsNestedInput
    shop?: ShopUpdateOneRequiredWithoutFollowersNestedInput
  }

  export type ShopFollowUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopFollowCreateManyInput = {
    id?: string
    userId: string
    shopId: string
    createdAt?: Date | string
  }

  export type ShopFollowUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopFollowUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AuditLogCreateInput = {
    id?: string
    timestamp?: Date | string
    user: string
    action: string
    module?: string | null
    actionType?: string | null
    targetId?: string | null
    targetName?: string | null
    ipAddress?: string | null
    metadata?: string | null
  }

  export type AuditLogUncheckedCreateInput = {
    id?: string
    timestamp?: Date | string
    user: string
    action: string
    module?: string | null
    actionType?: string | null
    targetId?: string | null
    targetName?: string | null
    ipAddress?: string | null
    metadata?: string | null
  }

  export type AuditLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    module?: NullableStringFieldUpdateOperationsInput | string | null
    actionType?: NullableStringFieldUpdateOperationsInput | string | null
    targetId?: NullableStringFieldUpdateOperationsInput | string | null
    targetName?: NullableStringFieldUpdateOperationsInput | string | null
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    metadata?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type AuditLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    module?: NullableStringFieldUpdateOperationsInput | string | null
    actionType?: NullableStringFieldUpdateOperationsInput | string | null
    targetId?: NullableStringFieldUpdateOperationsInput | string | null
    targetName?: NullableStringFieldUpdateOperationsInput | string | null
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    metadata?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type AuditLogCreateManyInput = {
    id?: string
    timestamp?: Date | string
    user: string
    action: string
    module?: string | null
    actionType?: string | null
    targetId?: string | null
    targetName?: string | null
    ipAddress?: string | null
    metadata?: string | null
  }

  export type AuditLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    module?: NullableStringFieldUpdateOperationsInput | string | null
    actionType?: NullableStringFieldUpdateOperationsInput | string | null
    targetId?: NullableStringFieldUpdateOperationsInput | string | null
    targetName?: NullableStringFieldUpdateOperationsInput | string | null
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    metadata?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type AuditLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    timestamp?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    module?: NullableStringFieldUpdateOperationsInput | string | null
    actionType?: NullableStringFieldUpdateOperationsInput | string | null
    targetId?: NullableStringFieldUpdateOperationsInput | string | null
    targetName?: NullableStringFieldUpdateOperationsInput | string | null
    ipAddress?: NullableStringFieldUpdateOperationsInput | string | null
    metadata?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type UserAddressCreateInput = {
    id?: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutAddressesInput
  }

  export type UserAddressUncheckedCreateInput = {
    id?: string
    userId: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserAddressUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutAddressesNestedInput
  }

  export type UserAddressUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserAddressCreateManyInput = {
    id?: string
    userId: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserAddressUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserAddressUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestCreateInput = {
    id?: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    shop: ShopCreateNestedOneWithoutUpdateRequestsInput
  }

  export type ShopUpdateRequestUncheckedCreateInput = {
    id?: string
    shopId: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateRequestUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutUpdateRequestsNestedInput
  }

  export type ShopUpdateRequestUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestCreateManyInput = {
    id?: string
    shopId: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateRequestUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpCreateInput = {
    id?: string
    email: string
    purpose: string
    codeHash: string
    attempts?: number
    expiresAt: Date | string
    usedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type EmailOtpUncheckedCreateInput = {
    id?: string
    email: string
    purpose: string
    codeHash: string
    attempts?: number
    expiresAt: Date | string
    usedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type EmailOtpUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    purpose?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    attempts?: IntFieldUpdateOperationsInput | number
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    usedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    purpose?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    attempts?: IntFieldUpdateOperationsInput | number
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    usedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpCreateManyInput = {
    id?: string
    email: string
    purpose: string
    codeHash: string
    attempts?: number
    expiresAt: Date | string
    usedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type EmailOtpUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    purpose?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    attempts?: IntFieldUpdateOperationsInput | number
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    usedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    purpose?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    attempts?: IntFieldUpdateOperationsInput | number
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    usedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type ShopNullableScalarRelationFilter = {
    is?: ShopWhereInput | null
    isNot?: ShopWhereInput | null
  }

  export type ShopFollowListRelationFilter = {
    every?: ShopFollowWhereInput
    some?: ShopFollowWhereInput
    none?: ShopFollowWhereInput
  }

  export type UserAddressListRelationFilter = {
    every?: UserAddressWhereInput
    some?: UserAddressWhereInput
    none?: UserAddressWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type ShopFollowOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserAddressOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    codFailCount?: SortOrder
    codBlockedUntil?: SortOrder
    codBlockReason?: SortOrder
    lastCodFailAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    avatar?: SortOrder
    gender?: SortOrder
    birthday?: SortOrder
    phoneNumber?: SortOrder
    mustChangePassword?: SortOrder
    emailVerified?: SortOrder
    failedLoginAttempts?: SortOrder
    loginLockedUntil?: SortOrder
    lastLoginAt?: SortOrder
    lastLoginIp?: SortOrder
    shopId?: SortOrder
    hubId?: SortOrder
  }

  export type UserAvgOrderByAggregateInput = {
    codFailCount?: SortOrder
    failedLoginAttempts?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    codFailCount?: SortOrder
    codBlockedUntil?: SortOrder
    codBlockReason?: SortOrder
    lastCodFailAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    avatar?: SortOrder
    gender?: SortOrder
    birthday?: SortOrder
    phoneNumber?: SortOrder
    mustChangePassword?: SortOrder
    emailVerified?: SortOrder
    failedLoginAttempts?: SortOrder
    loginLockedUntil?: SortOrder
    lastLoginAt?: SortOrder
    lastLoginIp?: SortOrder
    shopId?: SortOrder
    hubId?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    password?: SortOrder
    name?: SortOrder
    role?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    codFailCount?: SortOrder
    codBlockedUntil?: SortOrder
    codBlockReason?: SortOrder
    lastCodFailAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    avatar?: SortOrder
    gender?: SortOrder
    birthday?: SortOrder
    phoneNumber?: SortOrder
    mustChangePassword?: SortOrder
    emailVerified?: SortOrder
    failedLoginAttempts?: SortOrder
    loginLockedUntil?: SortOrder
    lastLoginAt?: SortOrder
    lastLoginIp?: SortOrder
    shopId?: SortOrder
    hubId?: SortOrder
  }

  export type UserSumOrderByAggregateInput = {
    codFailCount?: SortOrder
    failedLoginAttempts?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type UserScalarRelationFilter = {
    is?: UserWhereInput
    isNot?: UserWhereInput
  }

  export type UserListRelationFilter = {
    every?: UserWhereInput
    some?: UserWhereInput
    none?: UserWhereInput
  }

  export type ShopUpdateRequestListRelationFilter = {
    every?: ShopUpdateRequestWhereInput
    some?: ShopUpdateRequestWhereInput
    none?: ShopUpdateRequestWhereInput
  }

  export type ShopPenaltyRecordListRelationFilter = {
    every?: ShopPenaltyRecordWhereInput
    some?: ShopPenaltyRecordWhereInput
    none?: ShopPenaltyRecordWhereInput
  }

  export type UserOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ShopUpdateRequestOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ShopPenaltyRecordOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ShopCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    logo?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    responseRate?: SortOrder
    responseTime?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
    penaltyTier?: SortOrder
    flashSaleBlockedUntil?: SortOrder
    lastPenaltyAt?: SortOrder
    email?: SortOrder
    phoneNumber?: SortOrder
    pickupAddress?: SortOrder
    shippingSettings?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopAvgOrderByAggregateInput = {
    responseRate?: SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
  }

  export type ShopMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    logo?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    responseRate?: SortOrder
    responseTime?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
    penaltyTier?: SortOrder
    flashSaleBlockedUntil?: SortOrder
    lastPenaltyAt?: SortOrder
    email?: SortOrder
    phoneNumber?: SortOrder
    pickupAddress?: SortOrder
    shippingSettings?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    logo?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    responseRate?: SortOrder
    responseTime?: SortOrder
    status?: SortOrder
    blockedUntil?: SortOrder
    blockReason?: SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
    penaltyTier?: SortOrder
    flashSaleBlockedUntil?: SortOrder
    lastPenaltyAt?: SortOrder
    email?: SortOrder
    phoneNumber?: SortOrder
    pickupAddress?: SortOrder
    shippingSettings?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopSumOrderByAggregateInput = {
    responseRate?: SortOrder
    penaltyPoints?: SortOrder
    lateDispatchCount?: SortOrder
    sellerCancelCount?: SortOrder
    lostDisputeCount?: SortOrder
  }

  export type ShopScalarRelationFilter = {
    is?: ShopWhereInput
    isNot?: ShopWhereInput
  }

  export type ShopPenaltyRecordCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    points?: SortOrder
    reasonType?: SortOrder
    orderId?: SortOrder
    description?: SortOrder
    actor?: SortOrder
    createdAt?: SortOrder
  }

  export type ShopPenaltyRecordAvgOrderByAggregateInput = {
    points?: SortOrder
  }

  export type ShopPenaltyRecordMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    points?: SortOrder
    reasonType?: SortOrder
    orderId?: SortOrder
    description?: SortOrder
    actor?: SortOrder
    createdAt?: SortOrder
  }

  export type ShopPenaltyRecordMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    points?: SortOrder
    reasonType?: SortOrder
    orderId?: SortOrder
    description?: SortOrder
    actor?: SortOrder
    createdAt?: SortOrder
  }

  export type ShopPenaltyRecordSumOrderByAggregateInput = {
    points?: SortOrder
  }

  export type ShopFollowUserIdShopIdCompoundUniqueInput = {
    userId: string
    shopId: string
  }

  export type ShopFollowCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    shopId?: SortOrder
    createdAt?: SortOrder
  }

  export type ShopFollowMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    shopId?: SortOrder
    createdAt?: SortOrder
  }

  export type ShopFollowMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    shopId?: SortOrder
    createdAt?: SortOrder
  }

  export type AuditLogCountOrderByAggregateInput = {
    id?: SortOrder
    timestamp?: SortOrder
    user?: SortOrder
    action?: SortOrder
    module?: SortOrder
    actionType?: SortOrder
    targetId?: SortOrder
    targetName?: SortOrder
    ipAddress?: SortOrder
    metadata?: SortOrder
  }

  export type AuditLogMaxOrderByAggregateInput = {
    id?: SortOrder
    timestamp?: SortOrder
    user?: SortOrder
    action?: SortOrder
    module?: SortOrder
    actionType?: SortOrder
    targetId?: SortOrder
    targetName?: SortOrder
    ipAddress?: SortOrder
    metadata?: SortOrder
  }

  export type AuditLogMinOrderByAggregateInput = {
    id?: SortOrder
    timestamp?: SortOrder
    user?: SortOrder
    action?: SortOrder
    module?: SortOrder
    actionType?: SortOrder
    targetId?: SortOrder
    targetName?: SortOrder
    ipAddress?: SortOrder
    metadata?: SortOrder
  }

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type UserAddressCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    phone?: SortOrder
    region?: SortOrder
    details?: SortOrder
    isDefault?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    ghnDistrictId?: SortOrder
    ghnWardCode?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserAddressAvgOrderByAggregateInput = {
    lat?: SortOrder
    lng?: SortOrder
    ghnDistrictId?: SortOrder
  }

  export type UserAddressMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    phone?: SortOrder
    region?: SortOrder
    details?: SortOrder
    isDefault?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    ghnDistrictId?: SortOrder
    ghnWardCode?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserAddressMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    name?: SortOrder
    phone?: SortOrder
    region?: SortOrder
    details?: SortOrder
    isDefault?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    ghnDistrictId?: SortOrder
    ghnWardCode?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserAddressSumOrderByAggregateInput = {
    lat?: SortOrder
    lng?: SortOrder
    ghnDistrictId?: SortOrder
  }

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }
  export type JsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type ShopUpdateRequestCountOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    oldData?: SortOrder
    newData?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    rejectionReason?: SortOrder
    reviewedBy?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopUpdateRequestMaxOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    rejectionReason?: SortOrder
    reviewedBy?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type ShopUpdateRequestMinOrderByAggregateInput = {
    id?: SortOrder
    shopId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    rejectionReason?: SortOrder
    reviewedBy?: SortOrder
    reviewedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }

  export type EmailOtpCountOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    purpose?: SortOrder
    codeHash?: SortOrder
    attempts?: SortOrder
    expiresAt?: SortOrder
    usedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpAvgOrderByAggregateInput = {
    attempts?: SortOrder
  }

  export type EmailOtpMaxOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    purpose?: SortOrder
    codeHash?: SortOrder
    attempts?: SortOrder
    expiresAt?: SortOrder
    usedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpMinOrderByAggregateInput = {
    id?: SortOrder
    email?: SortOrder
    purpose?: SortOrder
    codeHash?: SortOrder
    attempts?: SortOrder
    expiresAt?: SortOrder
    usedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpSumOrderByAggregateInput = {
    attempts?: SortOrder
  }

  export type ShopCreateNestedOneWithoutStaffInput = {
    create?: XOR<ShopCreateWithoutStaffInput, ShopUncheckedCreateWithoutStaffInput>
    connectOrCreate?: ShopCreateOrConnectWithoutStaffInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopCreateNestedOneWithoutOwnerInput = {
    create?: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOwnerInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopFollowCreateNestedManyWithoutUserInput = {
    create?: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput> | ShopFollowCreateWithoutUserInput[] | ShopFollowUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutUserInput | ShopFollowCreateOrConnectWithoutUserInput[]
    createMany?: ShopFollowCreateManyUserInputEnvelope
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
  }

  export type UserAddressCreateNestedManyWithoutUserInput = {
    create?: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput> | UserAddressCreateWithoutUserInput[] | UserAddressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UserAddressCreateOrConnectWithoutUserInput | UserAddressCreateOrConnectWithoutUserInput[]
    createMany?: UserAddressCreateManyUserInputEnvelope
    connect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
  }

  export type ShopUncheckedCreateNestedOneWithoutOwnerInput = {
    create?: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOwnerInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopFollowUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput> | ShopFollowCreateWithoutUserInput[] | ShopFollowUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutUserInput | ShopFollowCreateOrConnectWithoutUserInput[]
    createMany?: ShopFollowCreateManyUserInputEnvelope
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
  }

  export type UserAddressUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput> | UserAddressCreateWithoutUserInput[] | UserAddressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UserAddressCreateOrConnectWithoutUserInput | UserAddressCreateOrConnectWithoutUserInput[]
    createMany?: UserAddressCreateManyUserInputEnvelope
    connect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type ShopUpdateOneWithoutStaffNestedInput = {
    create?: XOR<ShopCreateWithoutStaffInput, ShopUncheckedCreateWithoutStaffInput>
    connectOrCreate?: ShopCreateOrConnectWithoutStaffInput
    upsert?: ShopUpsertWithoutStaffInput
    disconnect?: ShopWhereInput | boolean
    delete?: ShopWhereInput | boolean
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutStaffInput, ShopUpdateWithoutStaffInput>, ShopUncheckedUpdateWithoutStaffInput>
  }

  export type ShopUpdateOneWithoutOwnerNestedInput = {
    create?: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOwnerInput
    upsert?: ShopUpsertWithoutOwnerInput
    disconnect?: ShopWhereInput | boolean
    delete?: ShopWhereInput | boolean
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutOwnerInput, ShopUpdateWithoutOwnerInput>, ShopUncheckedUpdateWithoutOwnerInput>
  }

  export type ShopFollowUpdateManyWithoutUserNestedInput = {
    create?: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput> | ShopFollowCreateWithoutUserInput[] | ShopFollowUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutUserInput | ShopFollowCreateOrConnectWithoutUserInput[]
    upsert?: ShopFollowUpsertWithWhereUniqueWithoutUserInput | ShopFollowUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ShopFollowCreateManyUserInputEnvelope
    set?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    disconnect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    delete?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    update?: ShopFollowUpdateWithWhereUniqueWithoutUserInput | ShopFollowUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ShopFollowUpdateManyWithWhereWithoutUserInput | ShopFollowUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
  }

  export type UserAddressUpdateManyWithoutUserNestedInput = {
    create?: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput> | UserAddressCreateWithoutUserInput[] | UserAddressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UserAddressCreateOrConnectWithoutUserInput | UserAddressCreateOrConnectWithoutUserInput[]
    upsert?: UserAddressUpsertWithWhereUniqueWithoutUserInput | UserAddressUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: UserAddressCreateManyUserInputEnvelope
    set?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    disconnect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    delete?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    connect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    update?: UserAddressUpdateWithWhereUniqueWithoutUserInput | UserAddressUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: UserAddressUpdateManyWithWhereWithoutUserInput | UserAddressUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: UserAddressScalarWhereInput | UserAddressScalarWhereInput[]
  }

  export type ShopUncheckedUpdateOneWithoutOwnerNestedInput = {
    create?: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
    connectOrCreate?: ShopCreateOrConnectWithoutOwnerInput
    upsert?: ShopUpsertWithoutOwnerInput
    disconnect?: ShopWhereInput | boolean
    delete?: ShopWhereInput | boolean
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutOwnerInput, ShopUpdateWithoutOwnerInput>, ShopUncheckedUpdateWithoutOwnerInput>
  }

  export type ShopFollowUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput> | ShopFollowCreateWithoutUserInput[] | ShopFollowUncheckedCreateWithoutUserInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutUserInput | ShopFollowCreateOrConnectWithoutUserInput[]
    upsert?: ShopFollowUpsertWithWhereUniqueWithoutUserInput | ShopFollowUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: ShopFollowCreateManyUserInputEnvelope
    set?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    disconnect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    delete?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    update?: ShopFollowUpdateWithWhereUniqueWithoutUserInput | ShopFollowUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: ShopFollowUpdateManyWithWhereWithoutUserInput | ShopFollowUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
  }

  export type UserAddressUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput> | UserAddressCreateWithoutUserInput[] | UserAddressUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UserAddressCreateOrConnectWithoutUserInput | UserAddressCreateOrConnectWithoutUserInput[]
    upsert?: UserAddressUpsertWithWhereUniqueWithoutUserInput | UserAddressUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: UserAddressCreateManyUserInputEnvelope
    set?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    disconnect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    delete?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    connect?: UserAddressWhereUniqueInput | UserAddressWhereUniqueInput[]
    update?: UserAddressUpdateWithWhereUniqueWithoutUserInput | UserAddressUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: UserAddressUpdateManyWithWhereWithoutUserInput | UserAddressUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: UserAddressScalarWhereInput | UserAddressScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutOwnedShopInput = {
    create?: XOR<UserCreateWithoutOwnedShopInput, UserUncheckedCreateWithoutOwnedShopInput>
    connectOrCreate?: UserCreateOrConnectWithoutOwnedShopInput
    connect?: UserWhereUniqueInput
  }

  export type UserCreateNestedManyWithoutShopInput = {
    create?: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput> | UserCreateWithoutShopInput[] | UserUncheckedCreateWithoutShopInput[]
    connectOrCreate?: UserCreateOrConnectWithoutShopInput | UserCreateOrConnectWithoutShopInput[]
    createMany?: UserCreateManyShopInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type ShopFollowCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput> | ShopFollowCreateWithoutShopInput[] | ShopFollowUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutShopInput | ShopFollowCreateOrConnectWithoutShopInput[]
    createMany?: ShopFollowCreateManyShopInputEnvelope
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
  }

  export type ShopUpdateRequestCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput> | ShopUpdateRequestCreateWithoutShopInput[] | ShopUpdateRequestUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopUpdateRequestCreateOrConnectWithoutShopInput | ShopUpdateRequestCreateOrConnectWithoutShopInput[]
    createMany?: ShopUpdateRequestCreateManyShopInputEnvelope
    connect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
  }

  export type ShopPenaltyRecordCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput> | ShopPenaltyRecordCreateWithoutShopInput[] | ShopPenaltyRecordUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopPenaltyRecordCreateOrConnectWithoutShopInput | ShopPenaltyRecordCreateOrConnectWithoutShopInput[]
    createMany?: ShopPenaltyRecordCreateManyShopInputEnvelope
    connect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
  }

  export type UserUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput> | UserCreateWithoutShopInput[] | UserUncheckedCreateWithoutShopInput[]
    connectOrCreate?: UserCreateOrConnectWithoutShopInput | UserCreateOrConnectWithoutShopInput[]
    createMany?: UserCreateManyShopInputEnvelope
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
  }

  export type ShopFollowUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput> | ShopFollowCreateWithoutShopInput[] | ShopFollowUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutShopInput | ShopFollowCreateOrConnectWithoutShopInput[]
    createMany?: ShopFollowCreateManyShopInputEnvelope
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
  }

  export type ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput> | ShopUpdateRequestCreateWithoutShopInput[] | ShopUpdateRequestUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopUpdateRequestCreateOrConnectWithoutShopInput | ShopUpdateRequestCreateOrConnectWithoutShopInput[]
    createMany?: ShopUpdateRequestCreateManyShopInputEnvelope
    connect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
  }

  export type ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput = {
    create?: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput> | ShopPenaltyRecordCreateWithoutShopInput[] | ShopPenaltyRecordUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopPenaltyRecordCreateOrConnectWithoutShopInput | ShopPenaltyRecordCreateOrConnectWithoutShopInput[]
    createMany?: ShopPenaltyRecordCreateManyShopInputEnvelope
    connect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
  }

  export type UserUpdateOneRequiredWithoutOwnedShopNestedInput = {
    create?: XOR<UserCreateWithoutOwnedShopInput, UserUncheckedCreateWithoutOwnedShopInput>
    connectOrCreate?: UserCreateOrConnectWithoutOwnedShopInput
    upsert?: UserUpsertWithoutOwnedShopInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutOwnedShopInput, UserUpdateWithoutOwnedShopInput>, UserUncheckedUpdateWithoutOwnedShopInput>
  }

  export type UserUpdateManyWithoutShopNestedInput = {
    create?: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput> | UserCreateWithoutShopInput[] | UserUncheckedCreateWithoutShopInput[]
    connectOrCreate?: UserCreateOrConnectWithoutShopInput | UserCreateOrConnectWithoutShopInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutShopInput | UserUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: UserCreateManyShopInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutShopInput | UserUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: UserUpdateManyWithWhereWithoutShopInput | UserUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type ShopFollowUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput> | ShopFollowCreateWithoutShopInput[] | ShopFollowUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutShopInput | ShopFollowCreateOrConnectWithoutShopInput[]
    upsert?: ShopFollowUpsertWithWhereUniqueWithoutShopInput | ShopFollowUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopFollowCreateManyShopInputEnvelope
    set?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    disconnect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    delete?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    update?: ShopFollowUpdateWithWhereUniqueWithoutShopInput | ShopFollowUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopFollowUpdateManyWithWhereWithoutShopInput | ShopFollowUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
  }

  export type ShopUpdateRequestUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput> | ShopUpdateRequestCreateWithoutShopInput[] | ShopUpdateRequestUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopUpdateRequestCreateOrConnectWithoutShopInput | ShopUpdateRequestCreateOrConnectWithoutShopInput[]
    upsert?: ShopUpdateRequestUpsertWithWhereUniqueWithoutShopInput | ShopUpdateRequestUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopUpdateRequestCreateManyShopInputEnvelope
    set?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    disconnect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    delete?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    connect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    update?: ShopUpdateRequestUpdateWithWhereUniqueWithoutShopInput | ShopUpdateRequestUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopUpdateRequestUpdateManyWithWhereWithoutShopInput | ShopUpdateRequestUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopUpdateRequestScalarWhereInput | ShopUpdateRequestScalarWhereInput[]
  }

  export type ShopPenaltyRecordUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput> | ShopPenaltyRecordCreateWithoutShopInput[] | ShopPenaltyRecordUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopPenaltyRecordCreateOrConnectWithoutShopInput | ShopPenaltyRecordCreateOrConnectWithoutShopInput[]
    upsert?: ShopPenaltyRecordUpsertWithWhereUniqueWithoutShopInput | ShopPenaltyRecordUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopPenaltyRecordCreateManyShopInputEnvelope
    set?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    disconnect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    delete?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    connect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    update?: ShopPenaltyRecordUpdateWithWhereUniqueWithoutShopInput | ShopPenaltyRecordUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopPenaltyRecordUpdateManyWithWhereWithoutShopInput | ShopPenaltyRecordUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopPenaltyRecordScalarWhereInput | ShopPenaltyRecordScalarWhereInput[]
  }

  export type UserUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput> | UserCreateWithoutShopInput[] | UserUncheckedCreateWithoutShopInput[]
    connectOrCreate?: UserCreateOrConnectWithoutShopInput | UserCreateOrConnectWithoutShopInput[]
    upsert?: UserUpsertWithWhereUniqueWithoutShopInput | UserUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: UserCreateManyShopInputEnvelope
    set?: UserWhereUniqueInput | UserWhereUniqueInput[]
    disconnect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    delete?: UserWhereUniqueInput | UserWhereUniqueInput[]
    connect?: UserWhereUniqueInput | UserWhereUniqueInput[]
    update?: UserUpdateWithWhereUniqueWithoutShopInput | UserUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: UserUpdateManyWithWhereWithoutShopInput | UserUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: UserScalarWhereInput | UserScalarWhereInput[]
  }

  export type ShopFollowUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput> | ShopFollowCreateWithoutShopInput[] | ShopFollowUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopFollowCreateOrConnectWithoutShopInput | ShopFollowCreateOrConnectWithoutShopInput[]
    upsert?: ShopFollowUpsertWithWhereUniqueWithoutShopInput | ShopFollowUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopFollowCreateManyShopInputEnvelope
    set?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    disconnect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    delete?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    connect?: ShopFollowWhereUniqueInput | ShopFollowWhereUniqueInput[]
    update?: ShopFollowUpdateWithWhereUniqueWithoutShopInput | ShopFollowUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopFollowUpdateManyWithWhereWithoutShopInput | ShopFollowUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
  }

  export type ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput> | ShopUpdateRequestCreateWithoutShopInput[] | ShopUpdateRequestUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopUpdateRequestCreateOrConnectWithoutShopInput | ShopUpdateRequestCreateOrConnectWithoutShopInput[]
    upsert?: ShopUpdateRequestUpsertWithWhereUniqueWithoutShopInput | ShopUpdateRequestUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopUpdateRequestCreateManyShopInputEnvelope
    set?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    disconnect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    delete?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    connect?: ShopUpdateRequestWhereUniqueInput | ShopUpdateRequestWhereUniqueInput[]
    update?: ShopUpdateRequestUpdateWithWhereUniqueWithoutShopInput | ShopUpdateRequestUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopUpdateRequestUpdateManyWithWhereWithoutShopInput | ShopUpdateRequestUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopUpdateRequestScalarWhereInput | ShopUpdateRequestScalarWhereInput[]
  }

  export type ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput = {
    create?: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput> | ShopPenaltyRecordCreateWithoutShopInput[] | ShopPenaltyRecordUncheckedCreateWithoutShopInput[]
    connectOrCreate?: ShopPenaltyRecordCreateOrConnectWithoutShopInput | ShopPenaltyRecordCreateOrConnectWithoutShopInput[]
    upsert?: ShopPenaltyRecordUpsertWithWhereUniqueWithoutShopInput | ShopPenaltyRecordUpsertWithWhereUniqueWithoutShopInput[]
    createMany?: ShopPenaltyRecordCreateManyShopInputEnvelope
    set?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    disconnect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    delete?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    connect?: ShopPenaltyRecordWhereUniqueInput | ShopPenaltyRecordWhereUniqueInput[]
    update?: ShopPenaltyRecordUpdateWithWhereUniqueWithoutShopInput | ShopPenaltyRecordUpdateWithWhereUniqueWithoutShopInput[]
    updateMany?: ShopPenaltyRecordUpdateManyWithWhereWithoutShopInput | ShopPenaltyRecordUpdateManyWithWhereWithoutShopInput[]
    deleteMany?: ShopPenaltyRecordScalarWhereInput | ShopPenaltyRecordScalarWhereInput[]
  }

  export type ShopCreateNestedOneWithoutPenaltyRecordsInput = {
    create?: XOR<ShopCreateWithoutPenaltyRecordsInput, ShopUncheckedCreateWithoutPenaltyRecordsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutPenaltyRecordsInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopUpdateOneRequiredWithoutPenaltyRecordsNestedInput = {
    create?: XOR<ShopCreateWithoutPenaltyRecordsInput, ShopUncheckedCreateWithoutPenaltyRecordsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutPenaltyRecordsInput
    upsert?: ShopUpsertWithoutPenaltyRecordsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutPenaltyRecordsInput, ShopUpdateWithoutPenaltyRecordsInput>, ShopUncheckedUpdateWithoutPenaltyRecordsInput>
  }

  export type UserCreateNestedOneWithoutFollowsInput = {
    create?: XOR<UserCreateWithoutFollowsInput, UserUncheckedCreateWithoutFollowsInput>
    connectOrCreate?: UserCreateOrConnectWithoutFollowsInput
    connect?: UserWhereUniqueInput
  }

  export type ShopCreateNestedOneWithoutFollowersInput = {
    create?: XOR<ShopCreateWithoutFollowersInput, ShopUncheckedCreateWithoutFollowersInput>
    connectOrCreate?: ShopCreateOrConnectWithoutFollowersInput
    connect?: ShopWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutFollowsNestedInput = {
    create?: XOR<UserCreateWithoutFollowsInput, UserUncheckedCreateWithoutFollowsInput>
    connectOrCreate?: UserCreateOrConnectWithoutFollowsInput
    upsert?: UserUpsertWithoutFollowsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutFollowsInput, UserUpdateWithoutFollowsInput>, UserUncheckedUpdateWithoutFollowsInput>
  }

  export type ShopUpdateOneRequiredWithoutFollowersNestedInput = {
    create?: XOR<ShopCreateWithoutFollowersInput, ShopUncheckedCreateWithoutFollowersInput>
    connectOrCreate?: ShopCreateOrConnectWithoutFollowersInput
    upsert?: ShopUpsertWithoutFollowersInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutFollowersInput, ShopUpdateWithoutFollowersInput>, ShopUncheckedUpdateWithoutFollowersInput>
  }

  export type UserCreateNestedOneWithoutAddressesInput = {
    create?: XOR<UserCreateWithoutAddressesInput, UserUncheckedCreateWithoutAddressesInput>
    connectOrCreate?: UserCreateOrConnectWithoutAddressesInput
    connect?: UserWhereUniqueInput
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type UserUpdateOneRequiredWithoutAddressesNestedInput = {
    create?: XOR<UserCreateWithoutAddressesInput, UserUncheckedCreateWithoutAddressesInput>
    connectOrCreate?: UserCreateOrConnectWithoutAddressesInput
    upsert?: UserUpsertWithoutAddressesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutAddressesInput, UserUpdateWithoutAddressesInput>, UserUncheckedUpdateWithoutAddressesInput>
  }

  export type ShopCreateNestedOneWithoutUpdateRequestsInput = {
    create?: XOR<ShopCreateWithoutUpdateRequestsInput, ShopUncheckedCreateWithoutUpdateRequestsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutUpdateRequestsInput
    connect?: ShopWhereUniqueInput
  }

  export type ShopUpdateOneRequiredWithoutUpdateRequestsNestedInput = {
    create?: XOR<ShopCreateWithoutUpdateRequestsInput, ShopUncheckedCreateWithoutUpdateRequestsInput>
    connectOrCreate?: ShopCreateOrConnectWithoutUpdateRequestsInput
    upsert?: ShopUpsertWithoutUpdateRequestsInput
    connect?: ShopWhereUniqueInput
    update?: XOR<XOR<ShopUpdateToOneWithWhereWithoutUpdateRequestsInput, ShopUpdateWithoutUpdateRequestsInput>, ShopUncheckedUpdateWithoutUpdateRequestsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }
  export type NestedJsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type ShopCreateWithoutStaffInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    owner: UserCreateNestedOneWithoutOwnedShopInput
    followers?: ShopFollowCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutStaffInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    followers?: ShopFollowUncheckedCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutStaffInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutStaffInput, ShopUncheckedCreateWithoutStaffInput>
  }

  export type ShopCreateWithoutOwnerInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserCreateNestedManyWithoutShopInput
    followers?: ShopFollowCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutOwnerInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserUncheckedCreateNestedManyWithoutShopInput
    followers?: ShopFollowUncheckedCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutOwnerInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
  }

  export type ShopFollowCreateWithoutUserInput = {
    id?: string
    createdAt?: Date | string
    shop: ShopCreateNestedOneWithoutFollowersInput
  }

  export type ShopFollowUncheckedCreateWithoutUserInput = {
    id?: string
    shopId: string
    createdAt?: Date | string
  }

  export type ShopFollowCreateOrConnectWithoutUserInput = {
    where: ShopFollowWhereUniqueInput
    create: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput>
  }

  export type ShopFollowCreateManyUserInputEnvelope = {
    data: ShopFollowCreateManyUserInput | ShopFollowCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type UserAddressCreateWithoutUserInput = {
    id?: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserAddressUncheckedCreateWithoutUserInput = {
    id?: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserAddressCreateOrConnectWithoutUserInput = {
    where: UserAddressWhereUniqueInput
    create: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput>
  }

  export type UserAddressCreateManyUserInputEnvelope = {
    data: UserAddressCreateManyUserInput | UserAddressCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type ShopUpsertWithoutStaffInput = {
    update: XOR<ShopUpdateWithoutStaffInput, ShopUncheckedUpdateWithoutStaffInput>
    create: XOR<ShopCreateWithoutStaffInput, ShopUncheckedCreateWithoutStaffInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutStaffInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutStaffInput, ShopUncheckedUpdateWithoutStaffInput>
  }

  export type ShopUpdateWithoutStaffInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    owner?: UserUpdateOneRequiredWithoutOwnedShopNestedInput
    followers?: ShopFollowUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutStaffInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    followers?: ShopFollowUncheckedUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopUpsertWithoutOwnerInput = {
    update: XOR<ShopUpdateWithoutOwnerInput, ShopUncheckedUpdateWithoutOwnerInput>
    create: XOR<ShopCreateWithoutOwnerInput, ShopUncheckedCreateWithoutOwnerInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutOwnerInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutOwnerInput, ShopUncheckedUpdateWithoutOwnerInput>
  }

  export type ShopUpdateWithoutOwnerInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutOwnerInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUncheckedUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUncheckedUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopFollowUpsertWithWhereUniqueWithoutUserInput = {
    where: ShopFollowWhereUniqueInput
    update: XOR<ShopFollowUpdateWithoutUserInput, ShopFollowUncheckedUpdateWithoutUserInput>
    create: XOR<ShopFollowCreateWithoutUserInput, ShopFollowUncheckedCreateWithoutUserInput>
  }

  export type ShopFollowUpdateWithWhereUniqueWithoutUserInput = {
    where: ShopFollowWhereUniqueInput
    data: XOR<ShopFollowUpdateWithoutUserInput, ShopFollowUncheckedUpdateWithoutUserInput>
  }

  export type ShopFollowUpdateManyWithWhereWithoutUserInput = {
    where: ShopFollowScalarWhereInput
    data: XOR<ShopFollowUpdateManyMutationInput, ShopFollowUncheckedUpdateManyWithoutUserInput>
  }

  export type ShopFollowScalarWhereInput = {
    AND?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
    OR?: ShopFollowScalarWhereInput[]
    NOT?: ShopFollowScalarWhereInput | ShopFollowScalarWhereInput[]
    id?: StringFilter<"ShopFollow"> | string
    userId?: StringFilter<"ShopFollow"> | string
    shopId?: StringFilter<"ShopFollow"> | string
    createdAt?: DateTimeFilter<"ShopFollow"> | Date | string
  }

  export type UserAddressUpsertWithWhereUniqueWithoutUserInput = {
    where: UserAddressWhereUniqueInput
    update: XOR<UserAddressUpdateWithoutUserInput, UserAddressUncheckedUpdateWithoutUserInput>
    create: XOR<UserAddressCreateWithoutUserInput, UserAddressUncheckedCreateWithoutUserInput>
  }

  export type UserAddressUpdateWithWhereUniqueWithoutUserInput = {
    where: UserAddressWhereUniqueInput
    data: XOR<UserAddressUpdateWithoutUserInput, UserAddressUncheckedUpdateWithoutUserInput>
  }

  export type UserAddressUpdateManyWithWhereWithoutUserInput = {
    where: UserAddressScalarWhereInput
    data: XOR<UserAddressUpdateManyMutationInput, UserAddressUncheckedUpdateManyWithoutUserInput>
  }

  export type UserAddressScalarWhereInput = {
    AND?: UserAddressScalarWhereInput | UserAddressScalarWhereInput[]
    OR?: UserAddressScalarWhereInput[]
    NOT?: UserAddressScalarWhereInput | UserAddressScalarWhereInput[]
    id?: StringFilter<"UserAddress"> | string
    userId?: StringFilter<"UserAddress"> | string
    name?: StringFilter<"UserAddress"> | string
    phone?: StringFilter<"UserAddress"> | string
    region?: StringFilter<"UserAddress"> | string
    details?: StringFilter<"UserAddress"> | string
    isDefault?: BoolFilter<"UserAddress"> | boolean
    lat?: FloatNullableFilter<"UserAddress"> | number | null
    lng?: FloatNullableFilter<"UserAddress"> | number | null
    ghnDistrictId?: IntNullableFilter<"UserAddress"> | number | null
    ghnWardCode?: StringNullableFilter<"UserAddress"> | string | null
    createdAt?: DateTimeFilter<"UserAddress"> | Date | string
    updatedAt?: DateTimeFilter<"UserAddress"> | Date | string
  }

  export type UserCreateWithoutOwnedShopInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    shop?: ShopCreateNestedOneWithoutStaffInput
    follows?: ShopFollowCreateNestedManyWithoutUserInput
    addresses?: UserAddressCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutOwnedShopInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    shopId?: string | null
    hubId?: string | null
    follows?: ShopFollowUncheckedCreateNestedManyWithoutUserInput
    addresses?: UserAddressUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutOwnedShopInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutOwnedShopInput, UserUncheckedCreateWithoutOwnedShopInput>
  }

  export type UserCreateWithoutShopInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    ownedShop?: ShopCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowCreateNestedManyWithoutUserInput
    addresses?: UserAddressCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutShopInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    ownedShop?: ShopUncheckedCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowUncheckedCreateNestedManyWithoutUserInput
    addresses?: UserAddressUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutShopInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput>
  }

  export type UserCreateManyShopInputEnvelope = {
    data: UserCreateManyShopInput | UserCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ShopFollowCreateWithoutShopInput = {
    id?: string
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutFollowsInput
  }

  export type ShopFollowUncheckedCreateWithoutShopInput = {
    id?: string
    userId: string
    createdAt?: Date | string
  }

  export type ShopFollowCreateOrConnectWithoutShopInput = {
    where: ShopFollowWhereUniqueInput
    create: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput>
  }

  export type ShopFollowCreateManyShopInputEnvelope = {
    data: ShopFollowCreateManyShopInput | ShopFollowCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ShopUpdateRequestCreateWithoutShopInput = {
    id?: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateRequestUncheckedCreateWithoutShopInput = {
    id?: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopUpdateRequestCreateOrConnectWithoutShopInput = {
    where: ShopUpdateRequestWhereUniqueInput
    create: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput>
  }

  export type ShopUpdateRequestCreateManyShopInputEnvelope = {
    data: ShopUpdateRequestCreateManyShopInput | ShopUpdateRequestCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type ShopPenaltyRecordCreateWithoutShopInput = {
    id?: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
  }

  export type ShopPenaltyRecordUncheckedCreateWithoutShopInput = {
    id?: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
  }

  export type ShopPenaltyRecordCreateOrConnectWithoutShopInput = {
    where: ShopPenaltyRecordWhereUniqueInput
    create: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput>
  }

  export type ShopPenaltyRecordCreateManyShopInputEnvelope = {
    data: ShopPenaltyRecordCreateManyShopInput | ShopPenaltyRecordCreateManyShopInput[]
    skipDuplicates?: boolean
  }

  export type UserUpsertWithoutOwnedShopInput = {
    update: XOR<UserUpdateWithoutOwnedShopInput, UserUncheckedUpdateWithoutOwnedShopInput>
    create: XOR<UserCreateWithoutOwnedShopInput, UserUncheckedCreateWithoutOwnedShopInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutOwnedShopInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutOwnedShopInput, UserUncheckedUpdateWithoutOwnedShopInput>
  }

  export type UserUpdateWithoutOwnedShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    shop?: ShopUpdateOneWithoutStaffNestedInput
    follows?: ShopFollowUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutOwnedShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    shopId?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    follows?: ShopFollowUncheckedUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserUpsertWithWhereUniqueWithoutShopInput = {
    where: UserWhereUniqueInput
    update: XOR<UserUpdateWithoutShopInput, UserUncheckedUpdateWithoutShopInput>
    create: XOR<UserCreateWithoutShopInput, UserUncheckedCreateWithoutShopInput>
  }

  export type UserUpdateWithWhereUniqueWithoutShopInput = {
    where: UserWhereUniqueInput
    data: XOR<UserUpdateWithoutShopInput, UserUncheckedUpdateWithoutShopInput>
  }

  export type UserUpdateManyWithWhereWithoutShopInput = {
    where: UserScalarWhereInput
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyWithoutShopInput>
  }

  export type UserScalarWhereInput = {
    AND?: UserScalarWhereInput | UserScalarWhereInput[]
    OR?: UserScalarWhereInput[]
    NOT?: UserScalarWhereInput | UserScalarWhereInput[]
    id?: StringFilter<"User"> | string
    email?: StringFilter<"User"> | string
    password?: StringFilter<"User"> | string
    name?: StringFilter<"User"> | string
    role?: StringFilter<"User"> | string
    status?: StringFilter<"User"> | string
    blockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    blockReason?: StringNullableFilter<"User"> | string | null
    codFailCount?: IntFilter<"User"> | number
    codBlockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    codBlockReason?: StringNullableFilter<"User"> | string | null
    lastCodFailAt?: DateTimeNullableFilter<"User"> | Date | string | null
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    avatar?: StringNullableFilter<"User"> | string | null
    gender?: StringNullableFilter<"User"> | string | null
    birthday?: StringNullableFilter<"User"> | string | null
    phoneNumber?: StringNullableFilter<"User"> | string | null
    mustChangePassword?: BoolFilter<"User"> | boolean
    emailVerified?: BoolFilter<"User"> | boolean
    failedLoginAttempts?: IntFilter<"User"> | number
    loginLockedUntil?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginAt?: DateTimeNullableFilter<"User"> | Date | string | null
    lastLoginIp?: StringNullableFilter<"User"> | string | null
    shopId?: StringNullableFilter<"User"> | string | null
    hubId?: StringNullableFilter<"User"> | string | null
  }

  export type ShopFollowUpsertWithWhereUniqueWithoutShopInput = {
    where: ShopFollowWhereUniqueInput
    update: XOR<ShopFollowUpdateWithoutShopInput, ShopFollowUncheckedUpdateWithoutShopInput>
    create: XOR<ShopFollowCreateWithoutShopInput, ShopFollowUncheckedCreateWithoutShopInput>
  }

  export type ShopFollowUpdateWithWhereUniqueWithoutShopInput = {
    where: ShopFollowWhereUniqueInput
    data: XOR<ShopFollowUpdateWithoutShopInput, ShopFollowUncheckedUpdateWithoutShopInput>
  }

  export type ShopFollowUpdateManyWithWhereWithoutShopInput = {
    where: ShopFollowScalarWhereInput
    data: XOR<ShopFollowUpdateManyMutationInput, ShopFollowUncheckedUpdateManyWithoutShopInput>
  }

  export type ShopUpdateRequestUpsertWithWhereUniqueWithoutShopInput = {
    where: ShopUpdateRequestWhereUniqueInput
    update: XOR<ShopUpdateRequestUpdateWithoutShopInput, ShopUpdateRequestUncheckedUpdateWithoutShopInput>
    create: XOR<ShopUpdateRequestCreateWithoutShopInput, ShopUpdateRequestUncheckedCreateWithoutShopInput>
  }

  export type ShopUpdateRequestUpdateWithWhereUniqueWithoutShopInput = {
    where: ShopUpdateRequestWhereUniqueInput
    data: XOR<ShopUpdateRequestUpdateWithoutShopInput, ShopUpdateRequestUncheckedUpdateWithoutShopInput>
  }

  export type ShopUpdateRequestUpdateManyWithWhereWithoutShopInput = {
    where: ShopUpdateRequestScalarWhereInput
    data: XOR<ShopUpdateRequestUpdateManyMutationInput, ShopUpdateRequestUncheckedUpdateManyWithoutShopInput>
  }

  export type ShopUpdateRequestScalarWhereInput = {
    AND?: ShopUpdateRequestScalarWhereInput | ShopUpdateRequestScalarWhereInput[]
    OR?: ShopUpdateRequestScalarWhereInput[]
    NOT?: ShopUpdateRequestScalarWhereInput | ShopUpdateRequestScalarWhereInput[]
    id?: StringFilter<"ShopUpdateRequest"> | string
    shopId?: StringFilter<"ShopUpdateRequest"> | string
    oldData?: JsonFilter<"ShopUpdateRequest">
    newData?: JsonFilter<"ShopUpdateRequest">
    reason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    status?: StringFilter<"ShopUpdateRequest"> | string
    rejectionReason?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedBy?: StringNullableFilter<"ShopUpdateRequest"> | string | null
    reviewedAt?: DateTimeNullableFilter<"ShopUpdateRequest"> | Date | string | null
    createdAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
    updatedAt?: DateTimeFilter<"ShopUpdateRequest"> | Date | string
  }

  export type ShopPenaltyRecordUpsertWithWhereUniqueWithoutShopInput = {
    where: ShopPenaltyRecordWhereUniqueInput
    update: XOR<ShopPenaltyRecordUpdateWithoutShopInput, ShopPenaltyRecordUncheckedUpdateWithoutShopInput>
    create: XOR<ShopPenaltyRecordCreateWithoutShopInput, ShopPenaltyRecordUncheckedCreateWithoutShopInput>
  }

  export type ShopPenaltyRecordUpdateWithWhereUniqueWithoutShopInput = {
    where: ShopPenaltyRecordWhereUniqueInput
    data: XOR<ShopPenaltyRecordUpdateWithoutShopInput, ShopPenaltyRecordUncheckedUpdateWithoutShopInput>
  }

  export type ShopPenaltyRecordUpdateManyWithWhereWithoutShopInput = {
    where: ShopPenaltyRecordScalarWhereInput
    data: XOR<ShopPenaltyRecordUpdateManyMutationInput, ShopPenaltyRecordUncheckedUpdateManyWithoutShopInput>
  }

  export type ShopPenaltyRecordScalarWhereInput = {
    AND?: ShopPenaltyRecordScalarWhereInput | ShopPenaltyRecordScalarWhereInput[]
    OR?: ShopPenaltyRecordScalarWhereInput[]
    NOT?: ShopPenaltyRecordScalarWhereInput | ShopPenaltyRecordScalarWhereInput[]
    id?: StringFilter<"ShopPenaltyRecord"> | string
    shopId?: StringFilter<"ShopPenaltyRecord"> | string
    points?: IntFilter<"ShopPenaltyRecord"> | number
    reasonType?: StringFilter<"ShopPenaltyRecord"> | string
    orderId?: StringNullableFilter<"ShopPenaltyRecord"> | string | null
    description?: StringFilter<"ShopPenaltyRecord"> | string
    actor?: StringFilter<"ShopPenaltyRecord"> | string
    createdAt?: DateTimeFilter<"ShopPenaltyRecord"> | Date | string
  }

  export type ShopCreateWithoutPenaltyRecordsInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    owner: UserCreateNestedOneWithoutOwnedShopInput
    staff?: UserCreateNestedManyWithoutShopInput
    followers?: ShopFollowCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutPenaltyRecordsInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserUncheckedCreateNestedManyWithoutShopInput
    followers?: ShopFollowUncheckedCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutPenaltyRecordsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutPenaltyRecordsInput, ShopUncheckedCreateWithoutPenaltyRecordsInput>
  }

  export type ShopUpsertWithoutPenaltyRecordsInput = {
    update: XOR<ShopUpdateWithoutPenaltyRecordsInput, ShopUncheckedUpdateWithoutPenaltyRecordsInput>
    create: XOR<ShopCreateWithoutPenaltyRecordsInput, ShopUncheckedCreateWithoutPenaltyRecordsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutPenaltyRecordsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutPenaltyRecordsInput, ShopUncheckedUpdateWithoutPenaltyRecordsInput>
  }

  export type ShopUpdateWithoutPenaltyRecordsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    owner?: UserUpdateOneRequiredWithoutOwnedShopNestedInput
    staff?: UserUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutPenaltyRecordsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUncheckedUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUncheckedUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput
  }

  export type UserCreateWithoutFollowsInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    shop?: ShopCreateNestedOneWithoutStaffInput
    ownedShop?: ShopCreateNestedOneWithoutOwnerInput
    addresses?: UserAddressCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutFollowsInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    shopId?: string | null
    hubId?: string | null
    ownedShop?: ShopUncheckedCreateNestedOneWithoutOwnerInput
    addresses?: UserAddressUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutFollowsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutFollowsInput, UserUncheckedCreateWithoutFollowsInput>
  }

  export type ShopCreateWithoutFollowersInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    owner: UserCreateNestedOneWithoutOwnedShopInput
    staff?: UserCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutFollowersInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserUncheckedCreateNestedManyWithoutShopInput
    updateRequests?: ShopUpdateRequestUncheckedCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutFollowersInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutFollowersInput, ShopUncheckedCreateWithoutFollowersInput>
  }

  export type UserUpsertWithoutFollowsInput = {
    update: XOR<UserUpdateWithoutFollowsInput, UserUncheckedUpdateWithoutFollowsInput>
    create: XOR<UserCreateWithoutFollowsInput, UserUncheckedCreateWithoutFollowsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutFollowsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutFollowsInput, UserUncheckedUpdateWithoutFollowsInput>
  }

  export type UserUpdateWithoutFollowsInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    shop?: ShopUpdateOneWithoutStaffNestedInput
    ownedShop?: ShopUpdateOneWithoutOwnerNestedInput
    addresses?: UserAddressUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutFollowsInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    shopId?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    ownedShop?: ShopUncheckedUpdateOneWithoutOwnerNestedInput
    addresses?: UserAddressUncheckedUpdateManyWithoutUserNestedInput
  }

  export type ShopUpsertWithoutFollowersInput = {
    update: XOR<ShopUpdateWithoutFollowersInput, ShopUncheckedUpdateWithoutFollowersInput>
    create: XOR<ShopCreateWithoutFollowersInput, ShopUncheckedCreateWithoutFollowersInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutFollowersInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutFollowersInput, ShopUncheckedUpdateWithoutFollowersInput>
  }

  export type ShopUpdateWithoutFollowersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    owner?: UserUpdateOneRequiredWithoutOwnedShopNestedInput
    staff?: UserUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutFollowersInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUncheckedUpdateManyWithoutShopNestedInput
    updateRequests?: ShopUpdateRequestUncheckedUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput
  }

  export type UserCreateWithoutAddressesInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
    shop?: ShopCreateNestedOneWithoutStaffInput
    ownedShop?: ShopCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutAddressesInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    shopId?: string | null
    hubId?: string | null
    ownedShop?: ShopUncheckedCreateNestedOneWithoutOwnerInput
    follows?: ShopFollowUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutAddressesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutAddressesInput, UserUncheckedCreateWithoutAddressesInput>
  }

  export type UserUpsertWithoutAddressesInput = {
    update: XOR<UserUpdateWithoutAddressesInput, UserUncheckedUpdateWithoutAddressesInput>
    create: XOR<UserCreateWithoutAddressesInput, UserUncheckedCreateWithoutAddressesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutAddressesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutAddressesInput, UserUncheckedUpdateWithoutAddressesInput>
  }

  export type UserUpdateWithoutAddressesInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    shop?: ShopUpdateOneWithoutStaffNestedInput
    ownedShop?: ShopUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutAddressesInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    shopId?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    ownedShop?: ShopUncheckedUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUncheckedUpdateManyWithoutUserNestedInput
  }

  export type ShopCreateWithoutUpdateRequestsInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    owner: UserCreateNestedOneWithoutOwnedShopInput
    staff?: UserCreateNestedManyWithoutShopInput
    followers?: ShopFollowCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordCreateNestedManyWithoutShopInput
  }

  export type ShopUncheckedCreateWithoutUpdateRequestsInput = {
    id?: string
    name: string
    logo?: string | null
    description?: string | null
    ownerId: string
    responseRate?: number
    responseTime?: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    penaltyPoints?: number
    lateDispatchCount?: number
    sellerCancelCount?: number
    lostDisputeCount?: number
    penaltyTier?: string
    flashSaleBlockedUntil?: Date | string | null
    lastPenaltyAt?: Date | string | null
    email?: string | null
    phoneNumber?: string | null
    pickupAddress?: string | null
    shippingSettings?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    staff?: UserUncheckedCreateNestedManyWithoutShopInput
    followers?: ShopFollowUncheckedCreateNestedManyWithoutShopInput
    penaltyRecords?: ShopPenaltyRecordUncheckedCreateNestedManyWithoutShopInput
  }

  export type ShopCreateOrConnectWithoutUpdateRequestsInput = {
    where: ShopWhereUniqueInput
    create: XOR<ShopCreateWithoutUpdateRequestsInput, ShopUncheckedCreateWithoutUpdateRequestsInput>
  }

  export type ShopUpsertWithoutUpdateRequestsInput = {
    update: XOR<ShopUpdateWithoutUpdateRequestsInput, ShopUncheckedUpdateWithoutUpdateRequestsInput>
    create: XOR<ShopCreateWithoutUpdateRequestsInput, ShopUncheckedCreateWithoutUpdateRequestsInput>
    where?: ShopWhereInput
  }

  export type ShopUpdateToOneWithWhereWithoutUpdateRequestsInput = {
    where?: ShopWhereInput
    data: XOR<ShopUpdateWithoutUpdateRequestsInput, ShopUncheckedUpdateWithoutUpdateRequestsInput>
  }

  export type ShopUpdateWithoutUpdateRequestsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    owner?: UserUpdateOneRequiredWithoutOwnedShopNestedInput
    staff?: UserUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUpdateManyWithoutShopNestedInput
  }

  export type ShopUncheckedUpdateWithoutUpdateRequestsInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    logo?: NullableStringFieldUpdateOperationsInput | string | null
    description?: NullableStringFieldUpdateOperationsInput | string | null
    ownerId?: StringFieldUpdateOperationsInput | string
    responseRate?: IntFieldUpdateOperationsInput | number
    responseTime?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    penaltyPoints?: IntFieldUpdateOperationsInput | number
    lateDispatchCount?: IntFieldUpdateOperationsInput | number
    sellerCancelCount?: IntFieldUpdateOperationsInput | number
    lostDisputeCount?: IntFieldUpdateOperationsInput | number
    penaltyTier?: StringFieldUpdateOperationsInput | string
    flashSaleBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastPenaltyAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    pickupAddress?: NullableStringFieldUpdateOperationsInput | string | null
    shippingSettings?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    staff?: UserUncheckedUpdateManyWithoutShopNestedInput
    followers?: ShopFollowUncheckedUpdateManyWithoutShopNestedInput
    penaltyRecords?: ShopPenaltyRecordUncheckedUpdateManyWithoutShopNestedInput
  }

  export type ShopFollowCreateManyUserInput = {
    id?: string
    shopId: string
    createdAt?: Date | string
  }

  export type UserAddressCreateManyUserInput = {
    id?: string
    name: string
    phone: string
    region: string
    details: string
    isDefault?: boolean
    lat?: number | null
    lng?: number | null
    ghnDistrictId?: number | null
    ghnWardCode?: string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopFollowUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    shop?: ShopUpdateOneRequiredWithoutFollowersNestedInput
  }

  export type ShopFollowUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopFollowUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    shopId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserAddressUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserAddressUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserAddressUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    phone?: StringFieldUpdateOperationsInput | string
    region?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    isDefault?: BoolFieldUpdateOperationsInput | boolean
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    ghnDistrictId?: NullableIntFieldUpdateOperationsInput | number | null
    ghnWardCode?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserCreateManyShopInput = {
    id?: string
    email: string
    password: string
    name: string
    role: string
    status?: string
    blockedUntil?: Date | string | null
    blockReason?: string | null
    codFailCount?: number
    codBlockedUntil?: Date | string | null
    codBlockReason?: string | null
    lastCodFailAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    avatar?: string | null
    gender?: string | null
    birthday?: string | null
    phoneNumber?: string | null
    mustChangePassword?: boolean
    emailVerified?: boolean
    failedLoginAttempts?: number
    loginLockedUntil?: Date | string | null
    lastLoginAt?: Date | string | null
    lastLoginIp?: string | null
    hubId?: string | null
  }

  export type ShopFollowCreateManyShopInput = {
    id?: string
    userId: string
    createdAt?: Date | string
  }

  export type ShopUpdateRequestCreateManyShopInput = {
    id?: string
    oldData: JsonNullValueInput | InputJsonValue
    newData: JsonNullValueInput | InputJsonValue
    reason?: string | null
    status?: string
    rejectionReason?: string | null
    reviewedBy?: string | null
    reviewedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type ShopPenaltyRecordCreateManyShopInput = {
    id?: string
    points: number
    reasonType: string
    orderId?: string | null
    description: string
    actor?: string
    createdAt?: Date | string
  }

  export type UserUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    ownedShop?: ShopUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
    ownedShop?: ShopUncheckedUpdateOneWithoutOwnerNestedInput
    follows?: ShopFollowUncheckedUpdateManyWithoutUserNestedInput
    addresses?: UserAddressUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    password?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    blockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    blockReason?: NullableStringFieldUpdateOperationsInput | string | null
    codFailCount?: IntFieldUpdateOperationsInput | number
    codBlockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    codBlockReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastCodFailAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    avatar?: NullableStringFieldUpdateOperationsInput | string | null
    gender?: NullableStringFieldUpdateOperationsInput | string | null
    birthday?: NullableStringFieldUpdateOperationsInput | string | null
    phoneNumber?: NullableStringFieldUpdateOperationsInput | string | null
    mustChangePassword?: BoolFieldUpdateOperationsInput | boolean
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    failedLoginAttempts?: IntFieldUpdateOperationsInput | number
    loginLockedUntil?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lastLoginIp?: NullableStringFieldUpdateOperationsInput | string | null
    hubId?: NullableStringFieldUpdateOperationsInput | string | null
  }

  export type ShopFollowUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutFollowsNestedInput
  }

  export type ShopFollowUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopFollowUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopUpdateRequestUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    oldData?: JsonNullValueInput | InputJsonValue
    newData?: JsonNullValueInput | InputJsonValue
    reason?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    rejectionReason?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedBy?: NullableStringFieldUpdateOperationsInput | string | null
    reviewedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordUncheckedUpdateWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ShopPenaltyRecordUncheckedUpdateManyWithoutShopInput = {
    id?: StringFieldUpdateOperationsInput | string
    points?: IntFieldUpdateOperationsInput | number
    reasonType?: StringFieldUpdateOperationsInput | string
    orderId?: NullableStringFieldUpdateOperationsInput | string | null
    description?: StringFieldUpdateOperationsInput | string
    actor?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}