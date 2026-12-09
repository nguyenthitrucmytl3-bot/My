import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, Check, Copy, ExternalLink } from 'lucide-react';
import {
  BRAND_CONTACT,
  formatVnd,
  type BoxySize,
  type SoulessProduct,
} from '../data/soulessData';

export interface CartItem {
  product: SoulessProduct;
  size: BoxySize;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: BoxySize, delta: number) => void;
  onRemoveItem: (productId: string, size: BoxySize) => void;
  onClearCart: () => void;
}

type PaymentMethod = 'cod' | 'vietqr' | 'momo';
type DeliveryRegion = 'hcm' | 'other';

interface ConfirmedReceipt {
  orderCode: string;
  customerName: string;
  phone: string;
  address: string;
  regionLabel: string;
  paymentLabel: string;
  itemsSummary: string;
  total: number;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherApplied, setVoucherApplied] = useState(false);
  const [voucherFeedback, setVoucherFeedback] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [region, setRegion] = useState<DeliveryRegion>('hcm');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);
  const [copiedZalo, setCopiedZalo] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountAmount = voucherApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const qualifiesFreeship = subtotal >= BRAND_CONTACT.freeshipThreshold;
  const shippingFee =
    items.length === 0 ? 0 : qualifiesFreeship ? 0 : BRAND_CONTACT.flatShippingFee;
  const grandTotal = afterDiscount + shippingFee;
  const amountToFreeship = Math.max(0, BRAND_CONTACT.freeshipThreshold - subtotal);

  const handleApplyVoucher = () => {
    const code = voucherInput.trim().toUpperCase();
    if (code === BRAND_CONTACT.voucherCode) {
      setVoucherApplied(true);
      setVoucherFeedback('Đã áp dụng mã SOULESS10 — giảm 10% cho khách mới.');
    } else {
      setVoucherApplied(false);
      setVoucherFeedback(
        'Mã không hợp lệ. Hiện SOULESS chỉ áp dụng mã SOULESS10 (-10% New Drop).'
      );
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng.');
      return;
    }

    setFormError(null);
    const paymentLabels: Record<PaymentMethod, string> = {
      cod: 'Đồng kiểm COD 100% (Mở kiểm tra vải trước khi thanh toán)',
      vietqr: 'Chuyển khoản VietQR',
      momo: 'Ví điện tử MoMo',
    };
    const regionLabel =
      region === 'hcm'
        ? 'Nội thành TP.HCM (Dự kiến 1–2 ngày)'
        : 'Hà Nội & Tỉnh thành khác (Dự kiến 2–4 ngày)';

    const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
    const orderCode = `SL26-${randomDigits}`;
    const itemsSummary = items
      .map(
        (it) =>
          `${it.product.code ? `[${it.product.code}] ` : ''}${it.product.name} (Size ${it.size} × ${it.quantity})`
      )
      .join('; ');

    setReceipt({
      orderCode,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      regionLabel,
      paymentLabel: paymentLabels[paymentMethod],
      itemsSummary,
      total: grandTotal,
    });
    onClearCart();
  };

  const handleCopyZaloMessage = async () => {
    if (!receipt) return;
    const msg = `Chào SOULESS, mình muốn xác nhận đơn ${receipt.orderCode}:\n- Sản phẩm: ${receipt.itemsSummary}\n- Tổng thanh toán: ${formatVnd(receipt.total)}\n- Thanh toán: ${receipt.paymentLabel}\n- Người nhận: ${receipt.customerName} (${receipt.phone})\n- Địa chỉ: ${receipt.address}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedZalo(true);
      window.setTimeout(() => setCopiedZalo(false), 2000);
    } catch {
      setCopiedZalo(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111111]/45"
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng SOULESS"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[500px] bg-white h-full overflow-y-auto flex flex-col border-l border-[#E2E2DC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E2DC] sticky top-0 bg-white z-10">
          <h3 className="font-display text-[17px] font-bold text-[#111111]">
            {receipt ? `Xác nhận đơn #${receipt.orderCode}` : `Giỏ hàng (${items.reduce((s, i) => s + i.quantity, 0)})`}
          </h3>
          <button
            type="button"
            onClick={() => {
              setReceipt(null);
              onClose();
            }}
            aria-label="Đóng giỏ hàng"
            className="p-2 text-[#5C5C57] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {receipt ? (
          <div className="p-6 space-y-6 flex-1">
            <div className="p-5 bg-[#F8F8F6] border border-[#E2E2DC] space-y-2">
              <p className="text-[12px] font-mono text-[#B91C1C] font-semibold">
                ĐÃ TẠO PHIẾU ĐẶT HÀNG · XUẤT KHO TỪ TP.HCM
              </p>
              <h4 className="font-display text-[20px] font-bold text-[#111111]">
                Đơn #{receipt.orderCode} đã sẵn sàng chốt nhanh
              </h4>
              <p className="text-[14px] text-[#3A3A36] leading-relaxed">
                Bạn có thể sao chép phiếu đơn dưới đây gửi thẳng sang Zalo CSKH{' '}
                <strong className="text-[#111111]">{BRAND_CONTACT.zaloDisplay}</strong>{' '}
                để nhân viên SOULESS kiểm tra tồn kho và xác nhận giao ngay (phản hồi trong 5 phút).
              </p>
            </div>

            <div className="space-y-2.5 text-[13.5px] border-t border-b border-[#E2E2DC] py-4">
              <div className="flex justify-between gap-4">
                <span className="text-[#5C5C57]">Người nhận</span>
                <span className="text-[#111111] font-medium text-right">
                  {receipt.customerName} · {receipt.phone}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5C5C57]">Địa chỉ</span>
                <span className="text-[#111111] text-right">{receipt.address}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5C5C57]">Giao hàng</span>
                <span className="text-[#111111] text-right">{receipt.regionLabel}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#5C5C57]">Thanh toán</span>
                <span className="text-[#111111] text-right">{receipt.paymentLabel}</span>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-[#E2E2DC]">
                <span className="font-semibold text-[#111111]">Tổng thanh toán</span>
                <span className="font-mono text-[16px] font-bold text-[#111111] tabular-nums">
                  {formatVnd(receipt.total)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleCopyZaloMessage()}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
              >
                {copiedZalo ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Đã sao chép nội dung đơn hàng</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Sao chép phiếu đơn gửi Zalo {BRAND_CONTACT.zaloDisplay}</span>
                  </>
                )}
              </button>

              <a
                href={BRAND_CONTACT.zaloLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-[#111111] text-[#111111] text-[13.5px] font-semibold hover:bg-[#F8F8F6] transition-colors"
              >
                <span>Mở Zalo CSKH SOULESS</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 flex-1 flex flex-col items-center justify-center text-center space-y-3">
            <p className="font-display text-[18px] font-bold text-[#111111]">
              Giỏ hàng của bạn đang trống
            </p>
            <p className="text-[14px] text-[#5C5C57] max-w-xs leading-relaxed">
              Chọn mẫu Boxy Tay Ngắn (420.000₫) hoặc Boxy Tay Dài (480.000₫). Mua từ 2 áo chắc chắn được Freeship toàn quốc.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2.5 bg-[#111111] text-[#F8F8F6] text-[13.5px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
            >
              Xem 14 mẫu Boxy Drop
            </button>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="flex-1 flex flex-col">
            <div className="p-6 space-y-6 flex-1">
              {/* Freeship Progress Notice */}
              <div className="p-3.5 bg-[#F8F8F6] border border-[#E2E2DC] text-[13px]">
                {qualifiesFreeship ? (
                  <p className="text-[#111111] font-medium">
                    Đơn hàng đủ điều kiện <strong>Freeship toàn quốc</strong> (từ 500.000₫).
                  </p>
                ) : (
                  <p className="text-[#3A3A36]">
                    Thêm{' '}
                    <strong className="font-mono text-[#111111] tabular-nums">
                      {formatVnd(amountToFreeship)}
                    </strong>{' '}
                    nữa để được <strong>Freeship toàn quốc</strong> (hiện đồng giá ship 30.000₫).
                  </p>
                )}
              </div>

              {/* Line Items */}
              <div className="divide-y divide-[#E2E2DC] border-t border-b border-[#E2E2DC]">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="py-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-mono text-[#5C5C57]">
                        {item.product.code ? `${item.product.code} · ` : ''}
                        Size {item.size} · {item.product.colorway}
                      </p>
                      <p className="text-[14.5px] font-semibold text-[#111111] leading-snug mt-0.5">
                        {item.product.name}
                      </p>
                      <p className="font-mono text-[13.5px] text-[#111111] mt-1 tabular-nums">
                        {formatVnd(item.product.price)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center border border-[#E2E2DC]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                          aria-label="Giảm số lượng"
                          className="p-1.5 text-[#111111] hover:bg-[#F8F8F6] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="px-2.5 text-[13px] font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                          aria-label="Tăng số lượng"
                          className="p-1.5 text-[#111111] hover:bg-[#F8F8F6] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.size)}
                        className="inline-flex items-center gap-1 text-[12px] text-[#5C5C57] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Voucher Code */}
              <div>
                <label
                  htmlFor="voucher-input"
                  className="block text-[12.5px] font-semibold text-[#111111] mb-1.5"
                >
                  Mã ưu đãi khách mới (New Drop)
                </label>
                <div className="flex gap-2">
                  <input
                    id="voucher-input"
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Nhập SOULESS10"
                    className="flex-1 px-3 py-2 text-[13.5px] font-mono uppercase bg-[#F8F8F6] border border-[#E2E2DC] focus:outline-none focus:border-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="px-4 py-2 text-[13px] font-semibold border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-[#F8F8F6] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
                {voucherFeedback && (
                  <p
                    className={`mt-1.5 text-[12.5px] ${
                      voucherApplied ? 'text-[#111111] font-medium' : 'text-[#B91C1C]'
                    }`}
                  >
                    {voucherFeedback}
                  </p>
                )}
              </div>

              {/* Payment & Delivery */}
              <div className="space-y-4 pt-2 border-t border-[#E2E2DC]">
                <div>
                  <span className="block text-[12.5px] font-semibold text-[#111111] mb-2">
                    Phương thức thanh toán
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'cod' as const, label: 'COD đồng kiểm' },
                      { id: 'vietqr' as const, label: 'VietQR' },
                      { id: 'momo' as const, label: 'MoMo' },
                    ].map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2 px-2 text-[12.5px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                          paymentMethod === pm.id
                            ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                            : 'bg-white text-[#333330] border-[#E2E2DC] hover:border-[#111111]'
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[12.5px] font-semibold text-[#111111] mb-2">
                    Khu vực giao hàng (Xuất kho TP.HCM)
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRegion('hcm')}
                      className={`py-2 px-3 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        region === 'hcm'
                          ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                          : 'bg-white text-[#333330] border-[#E2E2DC] hover:border-[#111111]'
                      }`}
                    >
                      TP.HCM (1–2 ngày)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegion('other')}
                      className={`py-2 px-3 text-[12.5px] font-medium border transition-colors cursor-pointer ${
                        region === 'other'
                          ? 'bg-[#111111] text-[#F8F8F6] border-[#111111]'
                          : 'bg-white text-[#333330] border-[#E2E2DC] hover:border-[#111111]'
                      }`}
                    >
                      Tỉnh khác (2–4 ngày)
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Họ và tên người nhận"
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F8F8F6] border border-[#E2E2DC] focus:outline-none focus:border-[#111111]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Số điện thoại (Zalo)"
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F8F8F6] border border-[#E2E2DC] focus:outline-none focus:border-[#111111]"
                  />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Địa chỉ giao hàng chi tiết"
                    className="w-full px-3.5 py-2.5 text-[14px] bg-[#F8F8F6] border border-[#E2E2DC] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                {formError && (
                  <p className="text-[13px] text-[#B91C1C]" role="alert">
                    {formError}
                  </p>
                )}
              </div>
            </div>

            {/* Totals & Submit */}
            <div className="p-6 border-t border-[#E2E2DC] bg-[#F8F8F6] sticky bottom-0 space-y-3">
              <div className="space-y-1.5 text-[13.5px]">
                <div className="flex justify-between">
                  <span className="text-[#5C5C57]">Tạm tính</span>
                  <span className="font-mono tabular-nums">{formatVnd(subtotal)}</span>
                </div>
                {voucherApplied && (
                  <div className="flex justify-between text-[#B91C1C]">
                    <span>Voucher SOULESS10 (-10%)</span>
                    <span className="font-mono tabular-nums">-{formatVnd(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#5C5C57]">Phí vận chuyển</span>
                  <span className="font-mono tabular-nums">
                    {shippingFee === 0 ? 'Freeship (0₫)' : formatVnd(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E2DC] text-[15px] font-bold text-[#111111]">
                  <span>Tổng thanh toán</span>
                  <span className="font-mono tabular-nums">{formatVnd(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 bg-[#111111] text-[#F8F8F6] text-[14px] font-semibold hover:bg-[#B91C1C] transition-colors cursor-pointer"
              >
                Tạo phiếu đặt hàng · Đồng kiểm COD
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
