import { get } from '/@/utils/http/axios';

enum URL {
  count = '/api/petOverview/count',
}

// 管理员：数据统计
const getPetOverviewApi = async () => get<any>({ url: URL.count, params: {}, data: {}, headers: {} });

export { getPetOverviewApi };

