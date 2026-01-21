<template>
  <a-layout id="components-layout-demo-custom-trigger">
    <a-layout-header style="background: #fff; padding: 0">
      <div class="header">
        <img class="header-logo" :src="logo">
        <span class="header-title">宠物后台管理系统</span>
        <div class="empty"></div>
        <a-button style="margin-right: 24px;" @click="handlePreview">前台预览</a-button>
        <span>管理员[{{ userStore.admin_user_name }}]</span>
        <a class="header-quit" @click="handleLogout">退出</a>
      </div>
    </a-layout-header>
    <a-layout>
      <a-layout-sider v-model="collapsed" collapsible >
        <a-menu 
          style="overflow:auto; overflow-x: hidden;" 
          v-model:selectedKeys="selectedKeys" 
          v-model:openKeys="openKeys"
          theme="dark" 
          mode="inline" 
          @click="handleClick"
        >
          <template v-for="item in menuList" :key="item.key">
            <!-- 有子菜单的情况 -->
            <a-sub-menu v-if="item.children && item.children.length > 0" :key="item.key">
              <template #icon>
                <component :is="item.icon" v-if="item.icon" />
              </template>
              <template #title>{{ item.title }}</template>
              <a-menu-item v-for="child in item.children" :key="child.key">
                <component :is="child.icon" v-if="child.icon" />
                <span>{{ child.title }}</span>
              </a-menu-item>
            </a-sub-menu>
            <!-- 没有子菜单的情况 -->
            <a-menu-item v-else :key="item.key">
              <component :is="item.icon" v-if="item.icon" />
              <span>{{ item.title }}</span>
            </a-menu-item>
          </template>
        </a-menu>
      </a-layout-sider>
      <a-layout-content :style="{ margin: '16px 16px', minHeight: '200px' }">
        <router-view/>
      </a-layout-content>
    </a-layout>
  </a-layout>

</template>
<script setup lang="ts">
import {useRouter, useRoute} from 'vue-router'
import logo from '/@/assets/images/k-logo.png'

import {
  HomeOutlined,
  AppstoreOutlined,
  FolderOutlined,
  UserOutlined,
  CommentOutlined,
  InfoCircleOutlined,
  TagOutlined,
  PieChartOutlined,
  DollarOutlined,
  LayoutOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  BarChartOutlined
} from '@ant-design/icons-vue';

import {ref, computed} from 'vue';
import {useUserStore} from "/@/store";

const userStore = useUserStore();

const selectedKeys = ref<any[]>([])
const openKeys = ref<any[]>([])
const collapsed = ref<boolean>(false)

const router = useRouter()
const route = useRoute()

// 菜单配置数组
const menuList = computed(() => [
  {
    key: 'petOverview',
    title: '数据统计',
    icon: BarChartOutlined
  },
  {
    key: 'cat',
    title: '猫咪管理',
    icon: DatabaseOutlined
  },
  {
    key: 'adoption',
    title: '领养审核',
    icon: CheckCircleOutlined
  },
  {
    key: 'article',
    title: '文章管理',
    icon: FileTextOutlined
  },
  {
    key: 'feedback',
    title: '反馈管理',
    icon: MessageOutlined
  },
  {
    key: 'thing',
    title: '宠物管理',
    icon: DatabaseOutlined
  },
  {
    key: 'classification',
    title: '分类管理',
    icon: LayoutOutlined
  },
  {
    key: 'tag',
    title: '标签管理',
    icon: TagOutlined
  },
  {
    key: 'order',
    title: '订单管理',
    icon: DollarOutlined
  },
  {
    key: 'comment',
    title: '评论管理',
    icon: CommentOutlined
  },
  {
    key: 'user',
    title: '用户管理',
    icon: UserOutlined
  },
  {
    key: 'operation',
    title: '运营管理',
    icon: FolderOutlined,
    children: [
      {
        key: 'ad',
        title: '广告管理',
        icon: AppstoreOutlined
      },
      {
        key: 'notice',
        title: '通知公告',
        icon: AppstoreOutlined
      }
    ]
  },
  {
    key: 'log',
    title: '日志管理',
    icon: FolderOutlined,
    children: [
      {
        key: 'loginLog',
        title: '登录日志',
        icon: AppstoreOutlined
      },
      {
        key: 'opLog',
        title: '操作日志',
        icon: AppstoreOutlined
      },
      {
        key: 'errorLog',
        title: '错误日志',
        icon: AppstoreOutlined
      }
    ]
  },
  {
    key: 'overview',
    title: '统计分析',
    icon: HomeOutlined
  },
  {
    key: 'sysInfo',
    title: '系统信息',
    icon: InfoCircleOutlined
  }
])

const handleClick = (info: any) => {
  const { key } = info
  console.log('点击路由===>', key, '完整info:', info)
  
  // 查找菜单项
  const menuItem = findMenuItem(menuList.value, key)
  console.log('找到的菜单项:', menuItem)
  
  // 如果找到菜单项且有子菜单，不跳转（让子菜单展开/收起）
  if (menuItem && menuItem.children && menuItem.children.length > 0) {
    console.log('有子菜单，不跳转')
    return
  }
  
  // 其他情况都进行路由跳转
  console.log('执行路由跳转到:', key)
  try {
    router.push({
      name: key,
    }).then(() => {
      console.log('路由跳转成功')
    }).catch((err) => {
      console.error('路由跳转失败:', err)
    })
  } catch (error) {
    console.error('路由跳转异常:', error)
  }
}

// 递归查找菜单项
const findMenuItem = (list: any[], key: string): any => {
  if (!list || list.length === 0) return null
  for (const item of list) {
    if (item.key === key) {
      return item
    }
    if (item.children && item.children.length > 0) {
      const found = findMenuItem(item.children, key)
      if (found) return found
    }
  }
  return null
}

const handlePreview = ()=>{
  let text = router.resolve({name: 'index'})
  window.open(text.href, '_blank')
}

onMounted(() => {
  console.log('当前路由===>', route.name)
  const currentRouteName = route.name as string
  selectedKeys.value = [currentRouteName]
  
  // 设置子菜单的展开状态
  const menuItem = findMenuItem(menuList.value, currentRouteName)
  if (menuItem) {
    // 查找父菜单
    const parentMenu = findParentMenu(menuList.value, currentRouteName)
    if (parentMenu) {
      openKeys.value = [parentMenu.key]
    }
  }
})

// 查找父菜单
const findParentMenu = (list: any[], key: string): any => {
  for (const item of list) {
    if (item.children) {
      const found = item.children.find((child: any) => child.key === key)
      if (found) {
        return item
      }
      const parent = findParentMenu(item.children, key)
      if (parent) return parent
    }
  }
  return null
}


const handleLogout = () => {
  userStore.adminLogout().then(res => {
    router.push({name: 'adminLogin'})
  })
}

</script>
<style scoped lang="less">

// header样式
.header {
  display: flex;
  flex-direction: row;
  align-items: center; // 垂直居中
  padding-left: 24px;
  padding-right: 24px;

  .header-logo {
    width: 32px;
    height: 32px;
    cursor: pointer;
  }

  .header-title {
    margin-left: 16px;
    font-size: 20px;
    font-weight: bold;
    text-align: center;
  }

  .empty {
    flex: 1;
  }

  .header-quit {
    margin-left: 12px;
  }
}


#components-layout-demo-custom-trigger {
  height: 100%;
}

#components-layout-demo-custom-trigger .trigger {
  font-size: 18px;
  line-height: 64px;
  padding: 0 24px;
  cursor: pointer;
  transition: color 0.3s;
}

#components-layout-demo-custom-trigger .trigger:hover {
  color: #1890ff;
}


:deep(.ant-layout-content) {
  overflow-x: hidden;
}

:deep(.ant-layout-sider) {
  padding: 16px 0;
  background-color: #f0f2f5;
}

:deep(.ant-menu) {
  padding-top: 16px;
  height: 100%;
}

//:deep(.ant-layout-sider-trigger) {
//  background-color: #fff;
//  height: 0px; // 故意设置0 隐藏
//}
</style>
