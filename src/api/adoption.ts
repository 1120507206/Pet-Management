import { get, post } from '/@/utils/http/axios';

enum URL {
  apply = '/api/adoption/apply',
  myCats = '/api/adoption/myCats',
  list = '/api/adoption/list',
  review = '/api/adoption/review',
}

// 申请领养
const applyAdoptionApi = async (data: any) => post<any>({ url: URL.apply, params: {}, data, headers: {} });

// 我的猫咪（已通过领养的）
const getMyCatsApi = async () => get<any>({ url: URL.myCats, params: {}, data: {}, headers: {} });

// 管理员：获取申请列表
const getAdoptionListApi = async (params: any) => get<any>({ url: URL.list, params, data: {}, headers: {} });

// 管理员：审核申请
const reviewAdoptionApi = async (data: any) => post<any>({ url: URL.review, params: {}, data, headers: {} });

export { applyAdoptionApi, getMyCatsApi, getAdoptionListApi, reviewAdoptionApi };

