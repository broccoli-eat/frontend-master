# 粤菜记忆系统 - 前端项目

## 项目简介

基于 Vue 3 + TypeScript + Element Plus 的粤菜食谱分享平台前端项目。

## 功能模块

### 1. 用户认证
- 用户注册/登录（支持手机号、邮箱）
- 密码强度校验（8位以上，含字母+数字）
- 图形验证码防刷
- JWT Token 认证

### 2. 菜谱管理
- 菜谱列表（分页、分类筛选、关键词搜索、排序）
- 菜谱详情（图文展示、烹饪步骤、视频教程）
- 发布菜谱（富文本编辑、图片上传、分类选择）
- 家传菜故事记录

### 3. 社交互动
- 评论功能（支持表情、审核机制）
- 点赞功能（实时更新）
- 收藏功能（我的菜谱本）

### 4. 个性化推荐
- 首页推荐菜谱（基于收藏历史）
- 热门菜谱排行榜
- 分类导航

### 5. 用户中心
- 个人资料编辑
- 我发布的菜谱管理
- 我的收藏管理

### 6. 管理员功能
- 用户管理（冻结/解冻、重置密码）
- 评论审核（批量通过/驳回）
- 系统数据统计

## 目录结构

```
src/
├── api/                    # API 接口
│   ├── admin-api.ts       # 管理员接口
│   ├── comment-api.ts     # 评论接口
│   ├── common-api.ts      # 公共接口
│   ├── recipe-api.ts      # 菜谱接口
│   └── user-api.ts        # 用户接口
├── components/            # 公共组件
│   ├── FileUpload.vue     # 文件上传
│   ├── Footer.vue         # 页脚
│   ├── Header.vue         # 页头
│   └── LeftMenu.vue       # 左侧菜单
├── router/                # 路由配置
│   └── index.ts
├── stores/                # Pinia 状态管理
│   ├── admin.ts          # 管理员状态
│   └── user.ts           # 用户状态
├── styles/               # 样式文件
│   ├── login.less
│   ├── style.less
│   └── var.less
├── utils/                 # 工具函数
│   ├── constants.ts      # 常量
│   ├── request.ts        # Axios 封装
│   └── utils.ts          # 通用工具
└── views/                # 页面组件
    ├── admin/             # 管理员模块
    │   ├── List.vue      # 管理员列表
    │   ├── Addorupdate.vue
    │   └── ReviewAudit.vue # 评论审核
    ├── recipe/            # 菜谱模块
    │   ├── List.vue      # 菜谱列表
    │   ├── Detail.vue    # 菜谱详情
    │   └── Addorupdate.vue # 发布/编辑菜谱
    ├── user/              # 用户模块
    │   ├── List.vue      # 用户管理
    │   ├── MyRecipes.vue # 我的菜谱
    │   └── FavoriteRecipes.vue # 我的收藏
    ├── Login.vue         # 登录/注册
    ├── WelcomeVue.vue    # 首页
    └── index.vue         # 主布局
```

## 路由配置

| 路径 | 组件 | 说明 |
|------|------|------|
| /login | Login.vue | 登录注册页 |
| / | index.vue | 主布局 |
| /welcome | WelcomeVue.vue | 首页 |
| /recipe | recipe/List.vue | 菜谱列表 |
| /recipe-detail/:id | recipe/Detail.vue | 菜谱详情 |
| /add-recipe | recipe/Addorupdate.vue | 发布菜谱 |
| /my-recipes | user/MyRecipes.vue | 我的菜谱 |
| /favorite-recipes | user/FavoriteRecipes.vue | 我的收藏 |
| /user | user/List.vue | 用户管理 |
| /admin | admin/List.vue | 管理员列表 |
| /review-audit | admin/ReviewAudit.vue | 评论审核 |

## 技术栈

- Vue 3
- TypeScript
- Vite
- Vue Router 4
- Pinia
- Element Plus
- Axios
- Less

## 运行项目

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建项目
npm run build
```

## 环境变量

创建 `.env.development` 和 `.env.production` 文件：

```env
VITE_APP_API_URL=后端API地址
```# pedadoptionsystem-vue

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```