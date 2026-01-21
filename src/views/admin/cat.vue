<template>
  <div>
    <div class="page-view">
      <div class="table-operations">
        <a-space>
          <a-button type="primary" @click="handleAdd">新增猫咪</a-button>
          <a-button @click="handleBatchDelete">批量删除</a-button>
          <a-input-search
            addon-before="名称"
            enter-button
            @search="onSearch"
            v-model:value="searchKeyword"
          />
          <a-select
            v-model:value="selectedBreed"
            placeholder="选择品种"
            style="width: 150px;"
            allowClear
            @change="loadData"
          >
            <a-select-option value="">全部</a-select-option>
            <a-select-option v-for="breed in breedList" :key="breed" :value="breed">
              {{ breed }}
            </a-select-option>
          </a-select>
        </a-space>
      </div>
      <a-table
        size="middle"
        rowKey="id"
        :loading="data.loading"
        :columns="columns"
        :data-source="data.dataList"
        :scroll="{ x: 'max-content' }"
        :row-selection="rowSelection"
        :pagination="{
          size: 'default',
          current: data.page,
          pageSize: data.pageSize,
          onChange: (current) => (data.page = current),
          showSizeChanger: false,
          showTotal: (total) => `共${total}条数据`,
        }"
      >
        <template #bodyCell="{ text, record, index, column }">
          <template v-if="column.key === 'cover'">
            <img :src="getImageUrl(record.cover)" style="width: 60px; height: 60px; object-fit: cover;" />
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-if="column.key === 'operation'">
            <span>
              <a @click="handleEdit(record)">编辑</a>
              <a-divider type="vertical" />
              <a @click="handleAddDynamic(record)">添加动态</a>
              <a-divider type="vertical" />
              <a-popconfirm title="确定删除?" ok-text="是" cancel-text="否" @confirm="confirmDelete(record)">
                <a href="#">删除</a>
              </a-popconfirm>
            </span>
          </template>
        </template>
      </a-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      :visible="modal.visible"
      :forceRender="true"
      :title="modal.title"
      width="880px"
      ok-text="确认"
      cancel-text="取消"
      @cancel="handleCancel"
      @ok="handleOk"
    >
      <div>
        <a-form ref="myform" :label-col="{ style: { width: '100px' } }" :model="modal.form" :rules="modal.rules">
          <a-row :gutter="24">
            <a-col span="24">
              <a-form-item label="猫咪名称" name="name">
                <a-input placeholder="请输入" v-model:value="modal.form.name"></a-input>
              </a-form-item>
            </a-col>
            <a-col span="12">
              <a-form-item label="品种" name="breed">
                <a-input placeholder="请输入" v-model:value="modal.form.breed"></a-input>
              </a-form-item>
            </a-col>
            <a-col span="12">
              <a-form-item label="年龄(月)" name="age">
                <a-input-number placeholder="请输入" v-model:value="modal.form.age" :min="0" style="width: 100%;"></a-input-number>
              </a-form-item>
            </a-col>
            <a-col span="12">
              <a-form-item label="性别" name="gender">
                <a-select placeholder="请选择" v-model:value="modal.form.gender">
                  <a-select-option value="男">男</a-select-option>
                  <a-select-option value="女">女</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col span="12">
              <a-form-item label="状态" name="status">
                <a-select placeholder="请选择" v-model:value="modal.form.status">
                  <a-select-option value="available">可领养</a-select-option>
                  <a-select-option value="adopted">已领养</a-select-option>
                  <a-select-option value="sick">生病</a-select-option>
                  <a-select-option value="other">其他</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="性格">
                <a-input placeholder="请输入" v-model:value="modal.form.personality"></a-input>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="封面">
                <a-upload-dragger
                  name="coverFile"
                  accept="image/*"
                  :multiple="false"
                  :before-upload="beforeUpload"
                  v-model:file-list="fileList"
                >
                  <p class="ant-upload-drag-icon">
                    <template v-if="modal.form.coverUrl">
                      <img :src="modal.form.coverUrl" style="width: 60px; height: 80px;" />
                    </template>
                    <template v-else>
                      <inbox-outlined></inbox-outlined>
                    </template>
                  </p>
                  <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
                </a-upload-dragger>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="照片">
                <a-upload
                  name="photoFiles"
                  accept="image/*"
                  :multiple="true"
                  :before-upload="beforeUploadPhotos"
                  v-model:file-list="photoFileList"
                >
                  <a-button>
                    <upload-outlined></upload-outlined>
                    上传照片
                  </a-button>
                </a-upload>
              </a-form-item>
            </a-col>
            <a-col span="24">
              <a-form-item label="详细描述">
                <a-textarea :rows="4" placeholder="请输入" v-model:value="modal.form.description"></a-textarea>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </div>
    </a-modal>

    <!-- 添加动态弹窗 -->
    <a-modal
      :visible="dynamicModal.visible"
      title="添加动态"
      @ok="handleDynamicOk"
      @cancel="dynamicModal.visible = false"
    >
      <a-form :model="dynamicForm">
        <a-form-item label="动态内容">
          <a-textarea
            :rows="4"
            placeholder="请输入动态内容"
            v-model:value="dynamicForm.content"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { InboxOutlined, UploadOutlined } from '@ant-design/icons-vue'
import { getCatListApi, createCatApi, updateCatApi, deleteCatApi, addCatDynamicApi, getBreedListApi } from '/@/api/cat'
import { BASE_URL } from '/@/store/constants'

const searchKeyword = ref('')
const selectedBreed = ref('')
const breedList = ref([])
const fileList = ref([])
const photoFileList = ref([])

const data = reactive({
  loading: false,
  dataList: [],
  page: 1,
  pageSize: 10,
  selectedRowKeys: []
})

const modal = reactive({
  visible: false,
  title: '新增猫咪',
  form: {
    id: null,
    name: '',
    breed: '',
    age: 0,
    gender: '',
    personality: '',
    status: 'available',
    description: '',
    coverUrl: ''
  },
  rules: {
    name: [{ required: true, message: '请输入猫咪名称', trigger: 'blur' }],
    breed: [{ required: true, message: '请输入品种', trigger: 'blur' }]
  }
})

const dynamicModal = reactive({
  visible: false
})

const dynamicForm = reactive({
  catId: null,
  content: ''
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '封面', key: 'cover', width: 100 },
  { title: '名称', dataIndex: 'name', key: 'name' },
  { title: '品种', dataIndex: 'breed', key: 'breed' },
  { title: '年龄', dataIndex: 'age', key: 'age', width: 80 },
  { title: '性别', dataIndex: 'gender', key: 'gender', width: 80 },
  { title: '状态', key: 'status', width: 100 },
  { title: '饥饿值', dataIndex: 'hungerValue', key: 'hungerValue', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'operation', width: 200, fixed: 'right' }
]

const rowSelection = {
  selectedRowKeys: data.selectedRowKeys,
  onChange: (selectedKeys) => {
    data.selectedRowKeys = selectedKeys
  }
}

const getImageUrl = (filename) => {
  if (!filename) return ''
  return `${BASE_URL}/api/staticfiles/cat/${filename}`
}

const getStatusColor = (status) => {
  const colorMap = {
    available: 'green',
    adopted: 'blue',
    sick: 'red',
    other: 'default'
  }
  return colorMap[status] || 'default'
}

const getStatusText = (status) => {
  const textMap = {
    available: '可领养',
    adopted: '已领养',
    sick: '生病',
    other: '其他'
  }
  return textMap[status] || '未知'
}

const loadData = async () => {
  data.loading = true
  try {
    const params = {}
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    if (selectedBreed.value) {
      params.breed = selectedBreed.value
    }
    const res = await getCatListApi(params)
    if (res.code === 200) {
      data.dataList = res.data || []
    }
  } catch (error) {
    console.error('加载数据失败', error)
  } finally {
    data.loading = false
  }
}

const loadBreedList = async () => {
  try {
    const res = await getBreedListApi()
    if (res.code === 200) {
      breedList.value = res.data || []
    }
  } catch (error) {
    console.error('加载品种列表失败', error)
  }
}

const onSearch = () => {
  loadData()
}

const handleAdd = () => {
  modal.title = '新增猫咪'
  modal.form = {
    id: null,
    name: '',
    breed: '',
    age: 0,
    gender: '',
    personality: '',
    status: 'available',
    description: '',
    coverUrl: ''
  }
  fileList.value = []
  photoFileList.value = []
  modal.visible = true
}

const handleEdit = (record) => {
  modal.title = '编辑猫咪'
  modal.form = { ...record }
  modal.form.coverUrl = getImageUrl(record.cover)
  fileList.value = []
  photoFileList.value = []
  modal.visible = true
}

const handleAddDynamic = (record) => {
  dynamicForm.catId = record.id
  dynamicForm.content = ''
  dynamicModal.visible = true
}

const handleDynamicOk = async () => {
  if (!dynamicForm.content) {
    message.warning('请输入动态内容')
    return
  }
  try {
    const res = await addCatDynamicApi({
      catId: dynamicForm.catId,
      content: dynamicForm.content
    })
    if (res.code === 200) {
      message.success('添加成功')
      dynamicModal.visible = false
    }
  } catch (error) {
    console.error('添加动态失败', error)
    message.error('添加失败')
  }
}

const handleOk = async () => {
  try {
    await myform.value.validate()
    const formData = new FormData()
    Object.keys(modal.form).forEach(key => {
      if (key !== 'coverUrl' && key !== 'id') {
        formData.append(key, modal.form[key])
      }
    })
    if (modal.form.id) {
      formData.append('id', modal.form.id)
    }
    
    if (fileList.value.length > 0) {
      formData.append('coverFile', fileList.value[0].originFileObj)
    }
    
    photoFileList.value.forEach(file => {
      formData.append('photoFiles', file.originFileObj)
    })

    const res = modal.form.id
      ? await updateCatApi(formData)
      : await createCatApi(formData)
    
    if (res.code === 200) {
      message.success(modal.form.id ? '更新成功' : '创建成功')
      modal.visible = false
      loadData()
    }
  } catch (error) {
    if (error.errorFields) {
      return
    }
    console.error('操作失败', error)
    message.error('操作失败')
  }
}

const handleCancel = () => {
  modal.visible = false
}

const handleBatchDelete = async () => {
  if (data.selectedRowKeys.length === 0) {
    message.warning('请选择要删除的数据')
    return
  }
  try {
    const res = await deleteCatApi({ ids: data.selectedRowKeys.join(',') })
    if (res.code === 200) {
      message.success('删除成功')
      loadData()
    }
  } catch (error) {
    console.error('删除失败', error)
    message.error('删除失败')
  }
}

const confirmDelete = async (record) => {
  try {
    const res = await deleteCatApi({ ids: record.id.toString() })
    if (res.code === 200) {
      message.success('删除成功')
      loadData()
    }
  } catch (error) {
    console.error('删除失败', error)
    message.error('删除失败')
  }
}

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件')
    return false
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    modal.form.coverUrl = e.target.result
  }
  reader.readAsDataURL(file)
  return false
}

const beforeUploadPhotos = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件')
    return false
  }
  return false
}

const myform = ref()

onMounted(() => {
  loadData()
  loadBreedList()
})
</script>

<style scoped lang="less">
.page-view {
  padding: 20px;
}

.table-operations {
  margin-bottom: 16px;
}
</style>

