import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  AlertTriangle,
  History,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { InventoryCategory, InventoryMovement, InventoryProduct } from '../../types';
import { formatCurrency, formatDate, localizeUnit } from '../../utils/format';
import {
  EmptyState,
  GlassCard,
  InputClass,
  Modal,
  PrimaryButton,
  SecondaryButton,
  SectionHeader,
  SlideDrawer,
} from '../common/UI';
import { ProductVisual } from './ProductVisual';

export const InventoryModule: React.FC = () => {
  const {
    data,
    language,
    t,
    addInventoryProduct,
    updateInventoryProduct,
    deleteInventoryProduct,
    adjustInventoryStock,
  } = useSalon();

  const [category, setCategory] = useState<'all' | InventoryCategory>('all');
  const [search, setSearch] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<InventoryProduct | null>(null);
  const [prodForm, setProdForm] = useState({
    nameDe: '',
    nameEn: '',
    sku: '',
    category: 'hair_products' as InventoryCategory,
    stock: 10,
    minStock: 5,
    purchasePrice: 15,
    sellingPrice: 36,
    supplier: '',
    unit: 'Bottle',
  });

  const [stockModal, setStockModal] = useState<{
    product: InventoryProduct;
    type: InventoryMovement['type'];
  } | null>(null);
  const [stockQty, setStockQty] = useState(5);
  const [stockReason, setStockReason] = useState('');

  const costLabel = language === 'de' ? 'EK' : 'Cost';
  const retailLabel = language === 'de' ? 'VK' : 'Retail';

  const summary = useMemo(() => {
    const totalValue = data.inventory.reduce((s, p) => s + p.stock * p.purchasePrice, 0);
    const lowStock = data.inventory.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStock = data.inventory.filter((p) => p.stock === 0).length;
    return {
      totalProducts: data.inventory.length,
      totalValue,
      lowStock,
      outOfStock,
    };
  }, [data.inventory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.inventory.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (onlyLow && p.stock > p.minStock) return false;
      if (q) {
        return `${p.nameDe} ${p.nameEn} ${p.sku} ${p.supplier}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [data.inventory, category, onlyLow, search]);

  const openProdModal = (prod?: InventoryProduct) => {
    if (prod) {
      setEditingProd(prod);
      setProdForm({
        nameDe: prod.nameDe,
        nameEn: prod.nameEn,
        sku: prod.sku,
        category: prod.category,
        stock: prod.stock,
        minStock: prod.minStock,
        purchasePrice: prod.purchasePrice,
        sellingPrice: prod.sellingPrice,
        supplier: prod.supplier,
        unit: localizeUnit(prod.unit, language),
      });
    } else {
      setEditingProd(null);
      setProdForm({
        nameDe: '',
        nameEn: '',
        sku: `AL-${Math.floor(100 + Math.random() * 899)}`,
        category: 'hair_products',
        stock: 10,
        minStock: 5,
        purchasePrice: 15,
        sellingPrice: 36,
        supplier: 'Véra Hair Lab',
        unit: language === 'de' ? 'Flasche' : 'Bottle',
      });
    }
    setProdModalOpen(true);
  };

  const saveProduct = () => {
    if (!prodForm.nameDe.trim() && !prodForm.nameEn.trim()) return;
    const payload = {
      ...prodForm,
      nameDe: prodForm.nameDe.trim() || prodForm.nameEn.trim(),
      nameEn: prodForm.nameEn.trim() || prodForm.nameDe.trim(),
    };
    if (editingProd) {
      updateInventoryProduct(editingProd.id, payload);
    } else {
      addInventoryProduct(payload);
    }
    setProdModalOpen(false);
  };

  const submitStock = () => {
    if (!stockModal) return;
    const fallbackDe =
      stockModal.type === 'in'
        ? 'Lieferung / Wareneingang'
        : stockModal.type === 'out'
        ? 'Salonverbrauch'
        : 'Bestandskorrektur';
    const fallbackEn =
      stockModal.type === 'in'
        ? 'Delivery / Stock In'
        : stockModal.type === 'out'
        ? 'Salon Usage'
        : 'Stock Adjustment';
    adjustInventoryStock(
      stockModal.product.id,
      stockModal.type,
      stockQty,
      stockReason.trim() || fallbackDe,
      stockReason.trim() || fallbackEn
    );
    setStockModal(null);
    setStockReason('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <SectionHeader
        title={t.inventory.title}
        subtitle={`${summary.totalProducts} ${t.inventory.totalProducts} · ${
          summary.lowStock + summary.outOfStock
        } ${language === 'de' ? 'Warnungen' : 'alerts'}`}
        actions={
          <>
            <SecondaryButton onClick={() => setHistoryOpen(true)}>
              <History className="w-3.5 h-3.5" />
              {t.inventory.history}
            </SecondaryButton>
            <PrimaryButton onClick={() => openProdModal()}>
              <Plus className="w-4 h-4" />
              {t.inventory.addProduct}
            </PrimaryButton>
          </>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.inventory.totalProducts}</p>
          <p className="font-mono-num text-2xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1.5">
            {summary.totalProducts}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.inventory.inventoryValue}</p>
          <p className="font-mono-num text-2xl font-medium text-[#17251D] dark:text-[#F4F7F3] mt-1.5">
            {formatCurrency(Math.round(summary.totalValue), language)}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.inventory.lowStock}</p>
          <p className="font-mono-num text-2xl font-medium text-[#9A6B0A] dark:text-[#FFB020] mt-1.5">
            {summary.lowStock}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-[#718078] dark:text-[#9BAFA2]">{t.inventory.outOfStock}</p>
          <p className="font-mono-num text-2xl font-medium text-[#B4434B] dark:text-[#E06C75] mt-1.5">
            {summary.outOfStock}
          </p>
        </GlassCard>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel rounded-[18px] p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              category === 'all'
                ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]'
            }`}
          >
            {t.inventory.allCategories}
          </button>
          {(Object.keys(t.status.inventoryCategory) as InventoryCategory[]).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                category === cat
                  ? 'bg-[#101B16] text-[#F4F7F3] dark:bg-[#FFB020] dark:text-[#080D0B]'
                  : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2]'
              }`}
            >
              {t.status.inventoryCategory[cat]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setOnlyLow((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors ${
              onlyLow
                ? 'bg-[#FFF6E0] text-[#87622f] border-[#D99A18]/45 dark:bg-[#2A2310] dark:text-[#e6c89c]'
                : 'glass-subtle text-[#4A5A51] dark:text-[#9BAFA2] border-transparent'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            {t.inventory.stockOnlyLow}
          </button>
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#718078] dark:text-[#9BAFA2]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.search}
              className={`${InputClass} pl-9 py-2 text-xs`}
            />
          </div>
        </div>
      </div>

      {/* Product Grid with Exact Visuals */}
      {filtered.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon={<Search className="w-5 h-5" />}
            title={language === 'de' ? 'Keine Produkte gefunden' : 'No products found'}
            description={
              language === 'de'
                ? 'Passen Sie Suche oder Filter an.'
                : 'Adjust your search or category filter.'
            }
          />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((p) => {
          const isOut = p.stock === 0;
          const isLow = p.stock > 0 && p.stock <= p.minStock;
          const pct = Math.min(100, Math.round((p.stock / Math.max(1, p.minStock * 2.5)) * 100));
          const barColor = isOut
            ? 'bg-[#B4434B]'
            : isLow
            ? 'bg-[#D99A18]'
            : 'bg-[#6A9D35]';
          const displayName = language === 'de' ? p.nameDe : p.nameEn;

          return (
            <GlassCard key={p.id} className="group overflow-hidden flex flex-col justify-between">
              <div>
                <ProductVisual product={p} alt={displayName} />

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                      {t.status.inventoryCategory[p.category]}
                    </p>
                    <span
                      className={`text-[11px] font-medium ${
                        isOut
                          ? 'text-[#B4434B] dark:text-[#E06C75]'
                          : isLow
                          ? 'text-[#9A6B0A] dark:text-[#FFB020]'
                          : 'text-[#4D7A22] dark:text-[#B7FF4A]'
                      }`}
                    >
                      {isOut
                        ? t.inventory.outAlert
                        : isLow
                        ? t.inventory.lowAlert
                        : t.inventory.inStock}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#17251D] dark:text-[#F4F7F3] mt-1 line-clamp-1">
                    {displayName}
                  </h3>
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] truncate mt-0.5">
                    {p.supplier}
                  </p>

                  {/* Graphical Stock Level Bar */}
                  <div className="mt-3.5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono-num font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                        {p.stock} {localizeUnit(p.unit, language)}
                      </span>
                      <span className="text-[11px] text-[#718078] dark:text-[#9BAFA2]">
                        Min: {p.minStock}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#e6dfd5] dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${Math.max(isOut ? 4 : pct, 4)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3.5 text-xs">
                    <div>
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">{costLabel}</p>
                      <p className="font-mono-num text-[#4A5A51] dark:text-[#9BAFA2]">
                        {formatCurrency(p.purchasePrice, language)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-[#718078] dark:text-[#9BAFA2]">{retailLabel}</p>
                      <p className="font-mono-num text-[#17251D] dark:text-[#F4F7F3] font-medium">
                        {p.sellingPrice > 0 ? formatCurrency(p.sellingPrice, language) : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#294438]/10 dark:border-white/8 flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStockModal({ product: p, type: 'in' });
                      setStockQty(5);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium glass-subtle text-[#4D7A22] dark:text-[#B7FF4A] hover:bg-white/90 dark:hover:bg-white/10"
                  >
                    <ArrowDownLeft className="w-3 h-3" />
                    {t.inventory.stockIn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStockModal({ product: p, type: 'out' });
                      setStockQty(1);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium glass-subtle text-[#9A6B0A] dark:text-[#FFB020] hover:bg-white/90 dark:hover:bg-white/10"
                  >
                    <ArrowUpRight className="w-3 h-3" />
                    {t.inventory.stockOut}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => openProdModal(p)}
                  className="text-[11px] font-medium text-[#4A5A51] dark:text-[#9BAFA2] hover:underline"
                >
                  {t.common.edit}
                </button>
              </div>
            </GlassCard>
          );
        })}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      <Modal
        open={prodModalOpen}
        onClose={() => setProdModalOpen(false)}
        title={editingProd ? t.inventory.editProduct : t.inventory.addProduct}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {language === 'de' ? 'Name (Deutsch)' : 'Name (German)'}
              </label>
              <input
                value={prodForm.nameDe}
                onChange={(e) => setProdForm({ ...prodForm, nameDe: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {language === 'de' ? 'Name (Englisch)' : 'Name (English)'}
              </label>
              <input
                value={prodForm.nameEn}
                onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.inventory.sku}
              </label>
              <input
                value={prodForm.sku}
                onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.services.category}
              </label>
              <select
                value={prodForm.category}
                onChange={(e) =>
                  setProdForm({ ...prodForm, category: e.target.value as InventoryCategory })
                }
                className={InputClass}
              >
                {(Object.keys(t.status.inventoryCategory) as InventoryCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {t.status.inventoryCategory[c]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.inventory.stock}
              </label>
              <input
                type="number"
                min={0}
                value={prodForm.stock}
                onChange={(e) =>
                  setProdForm({ ...prodForm, stock: Math.max(0, Number(e.target.value) || 0) })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.inventory.minStock}
              </label>
              <input
                type="number"
                min={0}
                value={prodForm.minStock}
                onChange={(e) =>
                  setProdForm({ ...prodForm, minStock: Math.max(0, Number(e.target.value) || 0) })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {costLabel} (€)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={prodForm.purchasePrice}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    purchasePrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {retailLabel} (€)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={prodForm.sellingPrice}
                onChange={(e) =>
                  setProdForm({
                    ...prodForm,
                    sellingPrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={InputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.inventory.supplier}
              </label>
              <input
                value={prodForm.supplier}
                onChange={(e) => setProdForm({ ...prodForm, supplier: e.target.value })}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1">
                {t.inventory.unit}
              </label>
              <input
                value={prodForm.unit}
                onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                className={InputClass}
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            {editingProd ? (
              <button
                onClick={() => {
                  deleteInventoryProduct(editingProd.id);
                  setProdModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4434B] dark:text-[#E06C75] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.common.delete}
              </button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <SecondaryButton onClick={() => setProdModalOpen(false)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton
                onClick={saveProduct}
                disabled={!prodForm.nameDe.trim() && !prodForm.nameEn.trim()}
              >
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        </div>
      </Modal>

      {/* Stock In / Out Modal */}
      <Modal
        open={Boolean(stockModal)}
        onClose={() => setStockModal(null)}
        title={
          stockModal
            ? `${
                stockModal.type === 'in'
                  ? t.inventory.stockIn
                  : stockModal.type === 'out'
                  ? t.inventory.stockOut
                  : t.inventory.adjust
              } · ${language === 'de' ? stockModal.product.nameDe : stockModal.product.nameEn}`
            : ''
        }
        maxWidth="max-w-md"
      >
        {stockModal && (
          <div className="space-y-4">
            <div className="flex items-center p-1 rounded-xl glass-subtle">
              {(['in', 'out', 'adjustment'] as const).map((tp) => (
                <button
                  key={tp}
                  onClick={() => setStockModal({ ...stockModal, type: tp })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    stockModal.type === tp
                      ? 'bg-white dark:bg-[#17271F] text-[#17251D] dark:text-[#F4F7F3] shadow-xs'
                      : 'text-[#718078] dark:text-[#9BAFA2]'
                  }`}
                >
                  {tp === 'in'
                    ? t.inventory.stockIn
                    : tp === 'out'
                    ? t.inventory.stockOut
                    : t.inventory.adjust}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.inventory.quantity} ({localizeUnit(stockModal.product.unit, language)})
              </label>
              <input
                type="number"
                min={0}
                value={stockQty}
                onChange={(e) => setStockQty(Math.max(0, Number(e.target.value)))}
                className={InputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5A51] dark:text-[#9BAFA2] mb-1.5">
                {t.inventory.movementReason}
              </label>
              <input
                value={stockReason}
                onChange={(e) => setStockReason(e.target.value)}
                className={InputClass}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <SecondaryButton onClick={() => setStockModal(null)}>
                {t.common.cancel}
              </SecondaryButton>
              <PrimaryButton
                onClick={submitStock}
                disabled={stockModal.type !== 'adjustment' && stockQty <= 0}
              >
                {t.common.save}
              </PrimaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Inventory Movement History Drawer */}
      <SlideDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={t.inventory.history}
        widthClass="max-w-md"
      >
        <div className="divide-y divide-[#294438]/10 dark:divide-white/8">
          {data.inventoryMovements.map((m) => {
            const p = data.inventory.find((x) => x.id === m.productId);
            return (
              <div key={m.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-[#17251D] dark:text-[#F4F7F3]">
                    {p ? (language === 'de' ? p.nameDe : p.nameEn) : m.productId}
                  </p>
                  <p className="text-[#4A5A51] dark:text-[#9BAFA2] mt-0.5">
                    {language === 'de' ? m.reasonDe : m.reasonEn}
                  </p>
                  <p className="text-[11px] text-[#718078] dark:text-[#9BAFA2] mt-0.5">
                    {formatDate(m.date, language, 'medium')} · {m.actorName}
                  </p>
                </div>
                <span
                  className={`font-mono-num font-semibold shrink-0 ${
                    m.type === 'in'
                      ? 'text-[#4D7A22] dark:text-[#B7FF4A]'
                      : 'text-[#9A6B0A] dark:text-[#FFB020]'
                  }`}
                >
                  {m.type === 'in' ? `+${m.quantity}` : m.type === 'out' ? `-${m.quantity}` : `=${m.quantity}`}
                </span>
              </div>
            );
          })}
        </div>
      </SlideDrawer>
    </div>
  );
};
