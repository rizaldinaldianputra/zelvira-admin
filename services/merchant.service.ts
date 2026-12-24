import api from '@/lib/api';

export interface Merchant {
  id: number;
  name: string;
  slug: string;
  code: string;
  description?: string;
  status: 'PENDING_REVIEW' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
  rejectionReason?: string;
  ownerUserId: number;
  addressLine?: string;
  cityName?: string;
  provinceName?: string;
  picName?: string;
  picPhone?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  commissionRate?: number;
  createdAt?: string;
}

export interface MerchantWithdrawRequest {
  id: number;
  merchantId: number;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  transferProofUrl?: string;
  rejectionReason?: string;
  createdAt?: string;
}

export const MerchantService = {
  adminListMerchants: async (status?: string, page = 0, size = 20) => {
    const res = await api.get('/merchants/admin/list', { params: { status: status || undefined, page, size } });
    return res.data?.data ?? res.data;
  },
  adminApproveMerchant: async (id: number) => {
    const res = await api.post(`/merchants/admin/${id}/approve`);
    return res.data?.data ?? res.data;
  },
  adminRejectMerchant: async (id: number, reason: string) => {
    const res = await api.post(`/merchants/admin/${id}/reject`, { reason });
    return res.data?.data ?? res.data;
  },
  adminListWithdraws: async (status?: string, page = 0, size = 20) => {
    const res = await api.get('/merchants/admin/withdraws', { params: { status: status || undefined, page, size } });
    return res.data?.data ?? res.data;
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
