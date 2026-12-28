import { apiClient as api } from '@/services/api.client';

export interface Merchant {
  id: number;
  name: string;
  slug: string;
  code: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  status: 'PENDING_REVIEW' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
  rejectionReason?: string;
  ownerUserId: number;
  addressLine?: string;
  cityName?: string;
  provinceName?: string;
  picName?: string;
  picPhone?: string;
  operatingHours?: string;
  isHolidayMode?: boolean;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  commissionRate?: number;
  createdAt?: string;
}

export interface MerchantWallet {
  id: number;
  merchantId: number;
  availableBalance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface MerchantMember {
  id: number;
  merchantId: number;
  userId: number;
  role: 'OWNER' | 'MANAGER' | 'STAFF_INVENTORY' | 'STAFF_ORDER' | 'STAFF_FINANCE' | 'STAFF_MARKETING';
  menuKeys?: string;
  isActive: boolean;
}

export interface MerchantWithdrawRequest {
  id: number;
  merchantId: number;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  status: 'PENDING' | 'APPROVED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  transferProofUrl?: string;
  rejectionReason?: string;
  createdAt?: string;
}

export const MerchantService = {
  adminListMerchants: async (status?: string, page = 0, size = 20) => {
    const res: any = await api.get('/merchants/admin/list', { params: { status: status || undefined, page, size } });
    return res?.content ? res : (res?.data?.content ? res.data : (res?.data?.data ?? res?.data ?? res));
  },
  adminApproveMerchant: async (id: number) => {
    const res: any = await api.post(`/merchants/admin/${id}/approve`);
    return res?.data?.data ?? res?.data ?? res;
  },
  adminRejectMerchant: async (id: number, reason: string) => {
    const res: any = await api.post(`/merchants/admin/${id}/reject`, { reason });
    return res?.data?.data ?? res?.data ?? res;
  },
  adminGetMerchantDetail: async (id: number) => {
    const res: any = await api.get(`/merchants/admin/${id}`);
    return res?.data?.data ?? res?.data ?? res;
  },
  adminSuspendMerchant: async (id: number, reason: string) => {
    const res: any = await api.post(`/merchants/admin/${id}/suspend`, { reason });
    return res?.data?.data ?? res?.data ?? res;
  },
  adminActivateMerchant: async (id: number) => {
    const res: any = await api.post(`/merchants/admin/${id}/activate`);
    return res?.data?.data ?? res?.data ?? res;
  },
  adminListWithdraws: async (status?: string, page = 0, size = 20) => {
    const res: any = await api.get('/merchants/admin/withdraws', { params: { status: status || undefined, page, size } });
    return res?.content ? res : (res?.data?.content ? res.data : (res?.data?.data ?? res?.data ?? res));
  },
  adminApproveWithdraw: async (withdrawId: number, transferProofUrl: string) => {
    const res = await api.post(`/merchants/admin/withdraws/${withdrawId}/approve`, { transferProofUrl });
    return res.data?.data ?? res.data;
  },
  adminRejectWithdraw: async (withdrawId: number, reason: string) => {
    const res = await api.post(`/merchants/admin/withdraws/${withdrawId}/reject`, { reason });
    return res.data?.data ?? res.data;
  },
};

export const MerchantPortalService = {
  getMyMerchants: async (): Promise<Merchant[]> => {
    const res = await api.get('/merchants/my');
    return res.data?.data ?? res.data ?? [];
  },
  getWallet: async (merchantId: number): Promise<MerchantWallet> => {
    const res = await api.get(`/merchants/${merchantId}/wallet`);
    return res.data?.data ?? res.data;
  },
  getLedgers: async (merchantId: number, page = 0, size = 20) => {
    const res = await api.get(`/merchants/${merchantId}/ledgers`, { params: { page, size } });
    return res.data?.data ?? res.data;
  },
  getWithdraws: async (merchantId: number, page = 0, size = 20) => {
    const res = await api.get(`/merchants/${merchantId}/withdraws`, { params: { page, size } });
    return res.data?.data ?? res.data;
  },
  requestWithdraw: async (merchantId: number, amount: number, idempotencyKey: string) => {
    const res = await api.post(`/merchants/${merchantId}/withdraw`, { amount, idempotencyKey });
    return res.data?.data ?? res.data;
  },
  getMembers: async (merchantId: number): Promise<MerchantMember[]> => {
    const res = await api.get(`/merchants/${merchantId}/members`);
    return res.data?.data ?? res.data ?? [];
  },
  addMember: async (merchantId: number, userId: number, role: MerchantMember['role'], menuKeys?: string) => {
    const res = await api.post(`/merchants/${merchantId}/members`, { userId, role, menuKeys });
    return res.data?.data ?? res.data;
  },
  removeMember: async (merchantId: number, targetUserId: number) => {
    await api.delete(`/merchants/${merchantId}/members/${targetUserId}`);
  },
};
