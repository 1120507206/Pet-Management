import { get, post } from '/@/utils/http/axios';

enum URL {
  list = '/api/cat/list',
  detail = '/api/cat/detail',
  breeds = '/api/cat/breeds',
  create = '/api/cat/create',
  update = '/api/cat/update',
  delete = '/api/cat/delete',
  addDynamic = '/api/cat/addDynamic',
}

// 获取猫咪列表
const getCatListApi = async (params: any) => get<any>({ url: URL.list, params, data: {}, headers: {} });

// 获取猫咪详情
const getCatDetailApi = async (params: any) => get<any>({ url: URL.detail, params, data: {}, headers: {} });

// 获取品种列表
const getBreedListApi = async () => get<any>({ url: URL.breeds, params: {}, data: {}, headers: {} });

// 管理员：创建猫咪
const createCatApi = async (data: any) => post<any>({ url: URL.create, params: {}, data, headers: { 'Content-Type': 'multipart/form-data;charset=utf-8' } });

// 管理员：更新猫咪
const updateCatApi = async (data: any) => post<any>({ url: URL.update, params: {}, data, headers: { 'Content-Type': 'multipart/form-data;charset=utf-8' } });

// 管理员：删除猫咪
const deleteCatApi = async (params: any) => post<any>({ url: URL.delete, params, headers: {} });

// 管理员：添加猫咪动态
const addCatDynamicApi = async (data: any) => post<any>({ url: URL.addDynamic, params: {}, data, headers: {} });

export { getCatListApi, getCatDetailApi, getBreedListApi, createCatApi, updateCatApi, deleteCatApi, addCatDynamicApi };

