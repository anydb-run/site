[![AnyDB.run](https://x-0.kdns.fr/pC2Xsc2KajR12pzGI8x_vwblNrCHBMobfJbgO2HKI-0)](https://anydb.run)

纯 Rust 编写、基于 TiKV 构建的分布式多协议数据库，原生兼容 PostgreSQL 19、[MariaDB 13](https://mariadb.org)（MySQL）、Oracle 与 [Valkey 9](https://valkey.io)（Redis）。

- 每核无锁架构，结合 TiKV 原生计算下推。
- 支持无限多租户、百万级空闲连接与按租户实时计量。
- 既可作为独立主库，也可直接挂载为从库，支持零停机迁移、只读分流与异地备份。
