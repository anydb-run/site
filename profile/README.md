# AnyDB

[![anydb.run](https://fastly.jsdelivr.net/gh/anydb-run/site@b9ee33a777ef681fbb21a2190425d8026713d6fb/res/minify/badge_site.svg)](https://anydb.run)

纯 Rust 编写、基于 TiKV 构建的分布式多协议数据库，原生兼容 PostgreSQL 19、MariaDB 13、Oracle 与 Valkey 9。

- 每核无锁架构，结合 TiKV 原生计算下推。
- 支持无限多租户、百万级空闲连接与按租户实时计量。
- 既可作为独立主库，也可直接挂载为从库，支持零停机迁移、只读分流与异地备份。
