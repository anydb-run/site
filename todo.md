结合命令行 i18n-site（参考 /Users/z/i18n/i18n.site ）翻译和 pug 做一个静态网站生成器

核心观点是，需要被 SEO 的部分，放到静态页面，不需要 SEO 的部分，做成 web 组件的 js，加载（比如语言选择）

pug 放到 ./src/pug

用 page.nt 配置 markdown 和 pug 模板的映射

自动扫描 pug 用了哪些自定义组件，生成的 html 中自动 import 对应的 js

输出目录为 dist，配置 gitignore

url 路径类似  域名/语言/xxx

同时生成 域名/xxx

并且生成

网页组件每个有独立的语言文件

语言文件有接口



i18n.js

export default (lang_hash_li)=>{
 (func)=>{
  return ()=>{
    //unbind()
  }
  }
}
onI18n( ( i18n )=>{})


你对照./todo.md的需求目标，反复开子代理code review已经实现的crate，对照ref/competitor下面竞品（尤其是tidb）的数据设计，结构，反思现在的底层数据设计，trait抽象，是否简洁优雅高效
对照./ref/base下面的tikv，思考我们是否重复利用它的下推等功能特性

你查看现有的anydb的crate
我有个问题，我们的计算层是不是无状态的（也就是可以启动很多个，相互不需要通讯，只需要对接后面的tikv就好了）


我们要求计算层不通讯，无状态，可以并发开多个，并且可以支持事务，你思考怎么设计底层架构，你拆分issue，按auto.md流程开发，落地（并修订todo.md追加这个需求）
你对照./todo.md的需求目标，反复开子代理code review已经实现的crate，对照ref/competitor下面竞品（尤其是tidb）的数据设计，结构，反思现在的底层数据设计，trait抽象，是否简洁优雅高效
对照./ref/base下面的tikv，思考我们是否重复利用它的下推等功能特性
思考crate拆分，模块架构、接口抽象、调用拓扑、数据结构，时间复杂度，空间复杂度，思考如何做得更好
反复开子代理审查，既要整体审查，也要开子代理逐个crate审查，一个一个审查，完成了，再从头来一遍，反复迭代，直到子代理认为代码完美
发现问题，创建issue/todo，然后按auto.md流程开发
我们不需要向下兼容，清理不需要的接口，修订代码和issue


多个数据公用底座的的trait设计，等等，你举一反三，细化优化review_loop.md,并扩展内容，一路扩展到postgresql的实现、测试、评测、应用实测
