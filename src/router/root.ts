// 路由表
const constantRouterMap = [
  // ============= 前台路由（用户端） =============

  // 根路径重定向到前台首页
  {
    path: '/',
    redirect: '/index'
  },

  // 前台主布局
  {
    path: '/index',
    name: 'index',
    redirect: '/index/catSquare',
    component: () => import('/@/views/index/index.vue'),
    children: [
      // 用户登录
      {
        path: 'login',
        name: 'login',
        component: () => import('/@/views/index/login.vue')
      },
      // 用户注册
      {
        path: 'register',
        name: 'register',
        component: () => import('/@/views/index/register.vue')
      },
      // 前台首页
      {
        path: 'portal',
        name: 'portal',
        component: () => import('/@/views/index/portal.vue')
      },
      // 商品详情页（原有功能）
      {
        path: 'detail',
        name: 'detail',
        component: () => import('/@/views/index/detail.vue')
      },
      // 订单确认页（原有功能）
      {
        path: 'confirm',
        name: 'confirm',
        component: () => import('/@/views/index/confirm.vue')
      },
      // 支付页面（原有功能）
      {
        path: 'pay',
        name: 'pay',
        component: () => import('/@/views/index/pay.vue')
      },
      // 搜索页面（原有功能）
      {
        path: 'search',
        name: 'search',
        component: () => import('/@/views/index/search.vue')
      },
      // 猫咪广场 - 展示所有可领养的猫咪列表，支持按品种筛选和搜索
      {
        path: 'catSquare',
        name: 'catSquare',
        component: () => import('/@/views/index/cat-square.vue')
      },
      // 猫咪详情页 - 显示猫咪详细信息（年龄、性格、照片）、近期动态、申请领养
      {
        path: 'catDetail',
        name: 'catDetail',
        component: () => import('/@/views/index/cat-detail.vue')
      },
      // 我的猫咪 - 显示已通过领养的猫咪，可以投喂
      {
        path: 'myCatsView',
        name: 'myCatsView',
        component: () => import('/@/views/index/user/my-cats-view.vue')
      },
      // 文章列表页 - 展示养猫科普文章列表，替换原商城商品列表
      {
        path: 'articleList',
        name: 'articleList',
        component: () => import('/@/views/index/article-list.vue')
      },
      // 文章详情页 - 查看文章内容、支持点赞
      {
        path: 'articleDetail',
        name: 'articleDetail',
        component: () => import('/@/views/index/article-detail.vue')
      },
      // 用户中心
      {
        path: 'usercenter',
        name: 'usercenter',
        redirect: '/index/usercenter/addressView',
        component: () => import('/@/views/index/usercenter.vue'),
        children: [
          // 收货地址管理（原有功能）
          {
            path: 'addressView',
            name: 'addressView',
            component: () => import('/@/views/index/user/address-view.vue')
          },
          // 心愿单（原有功能）
          {
            path: 'wishThingView',
            name: 'wishThingView',
            component: () => import('/@/views/index/user/wish-thing-view.vue')
          },
          // 收藏列表（原有功能）
          {
            path: 'collectThingView',
            name: 'collectThingView',
            component: () => import('/@/views/index/user/collect-thing-view.vue')
          },
          // 订单列表（原有功能）
          {
            path: 'orderView',
            name: 'orderView',
            component: () => import('/@/views/index/user/order-view.vue')
          },
          // 个人信息编辑 - 修改昵称、头像、手机号
          {
            path: 'userInfoEditView',
            name: 'userInfoEditView',
            component: () => import('/@/views/index/user/userinfo-edit-view.vue')
          },
          // 关注列表（原有功能）
          {
            path: 'followView',
            name: 'followView',
            component: () => import('/@/views/index/user/follow-view.vue')
          },
          // 粉丝列表（原有功能）
          {
            path: 'fansView',
            name: 'fansView',
            component: () => import('/@/views/index/user/fans-view.vue')
          },
          // 积分记录（原有功能）
          {
            path: 'scoreView',
            name: 'scoreView',
            component: () => import('/@/views/index/user/score-view.vue')
          },
          // 评论管理（原有功能）
          {
            path: 'commentView',
            name: 'commentView',
            component: () => import('/@/views/index/user/comment-view.vue')
          },
          // 安全设置 - 修改密码
          {
            path: 'securityView',
            name: 'securityView',
            component: () => import('/@/views/index/user/security-view.vue')
          },
          // 推送设置（原有功能）
          {
            path: 'pushView',
            name: 'pushView',
            component: () => import('/@/views/index/user/push-view.vue')
          },
          // 消息中心（原有功能）
          {
            path: 'messageView',
            name: 'messageView',
            component: () => import('/@/views/index/user/message-view.vue')
          },

          // 留言反馈 - 向管理员提交反馈或建议（一对一，非公开论坛）
          {
            path: 'feedbackView',
            name: 'feedbackView',
            component: () => import('/@/views/index/user/feedback-view.vue')
          },
        ]
      }
    ]
  },

  // ============= 管理后台路由（管理员端） =============

  // 管理员登录页
  {
    path: '/adminLogin',
    name: 'adminLogin',
    component: () => import('/@/views/admin/admin-login.vue'),
  },

  // 管理后台主布局
  {
    path: '/admin',
    name: 'admin',
    redirect: '/admin/thing',
    component: () => import('/@/views/admin/main.vue'),
    children: [
      // 数据统计首页（原有功能）
      { path: 'overview', name: 'overview', component: () => import('/@/views/admin/overview.vue') },
      // 订单管理（原有功能）
      { path: 'order', name: 'order', component: () => import('/@/views/admin/order.vue') },
      // 宠物管理（原有功能）
      { path: 'thing', name: 'thing', component: () => import('/@/views/admin/thing.vue') },
      // 评论管理（原有功能）
      { path: 'comment', name: 'comment', component: () => import('/@/views/admin/comment.vue') },
      // 用户管理（原有功能）
      { path: 'user', name: 'user', component: () => import('/@/views/admin/user.vue') },
      // 分类管理（原有功能）
      { path: 'classification', name: 'classification', component: () => import('/@/views/admin/classification.vue') },
      // 标签管理（原有功能）
      { path: 'tag', name: 'tag', component: () => import('/@/views/admin/tag.vue') },
      // 广告管理（原有功能）
      { path: 'ad', name: 'ad', component: () => import('/@/views/admin/ad.vue') },
      // 通知公告管理（原有功能）
      { path: 'notice', name: 'notice', component: () => import('/@/views/admin/notice.vue') },
      // 登录日志（原有功能）
      { path: 'loginLog', name: 'loginLog', component: () => import('/@/views/admin/login-log.vue') },
      // 操作日志（原有功能）
      { path: 'opLog', name: 'opLog', component: () => import('/@/views/admin/op-log.vue') },
      // 错误日志（原有功能）
      { path: 'errorLog', name: 'errorLog', component: () => import('/@/views/admin/error-log.vue') },
      // 系统信息（原有功能）
      { path: 'sysInfo', name: 'sysInfo', component: () => import('/@/views/admin/sys-info.vue') },
      // 宠物系统数据统计 - 用户总数、猫咪总数、文章总数、待审核申请数
      { path: 'petOverview', name: 'petOverview', component: () => import('/@/views/admin/pet-overview.vue') },
      // 猫咪信息管理 - 发布、编辑、删除猫咪，编辑猫咪状态，添加猫咪动态
      { path: 'cat', name: 'cat', component: () => import('/@/views/admin/cat.vue') },
      // 领养审核 - 列表展示所有待审核申请，管理员可以通过或拒绝
      { path: 'adoption', name: 'adoption', component: () => import('/@/views/admin/adoption.vue') },
      // 科普文章管理 - 发布、编辑、删除养猫科普文章，使用富文本编辑器
      { path: 'article', name: 'article', component: () => import('/@/views/admin/article.vue') },
      // 反馈管理 - 查看用户的留言反馈，回复反馈
      { path: 'feedback', name: 'feedback', component: () => import('/@/views/admin/feedback.vue') },
    ]
  },
];

export default constantRouterMap;
