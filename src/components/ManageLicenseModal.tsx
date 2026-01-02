import React, { useState, useEffect } from 'react';
import { X, Edit2, Check, XCircle } from 'lucide-react';
import { getApiBaseUrl } from '../utils/api';
import { getGSTRate, getGSTLabel } from '../utils/gst';

interface ManageLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseId: string;
  onSuccess: () => void;
  type?: 'purchase' | 'sale';
}

function ManageLicenseModal({ isOpen, onClose, purchaseId, onSuccess, type = 'purchase' }: ManageLicenseModalProps) {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<any | null>(null);

  // Helper function to format date for HTML input (YYYY-MM-DD)
  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString || dateString === '0000-00-00 00:00:00' || dateString === '0000-00-00' || dateString === 'null') return '';
    
    // Split to get just the date part (YYYY-MM-DD)
    const datePart = dateString.split(' ')[0];
    
    // Ensure it's in YYYY-MM-DD format
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
      return datePart;
    }

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return '';
    }
  };

  const formatDateDisplay = (dateString: string | null | undefined): string => {
    if (!dateString || dateString === '0000-00-00 00:00:00' || dateString === '0000-00-00' || dateString === 'null') return '-';
    try {
      const datePart = dateString.split(' ')[0];
      const [year, month, day] = datePart.split('-');
      return `${day}-${month}-${year}`;
    } catch {
      return '-';
    }
  };

  useEffect(() => {
    if (isOpen && purchaseId) {
      fetchData();
    } else {
      setData(null);
      setError(null);
      setIsEditing(false);
      setEditedData(null);
    }
  }, [isOpen, purchaseId, type]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const endpoint = type === 'purchase' ? '/licenses' : '/sales';
      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || `Failed to fetch ${type}`);
      
      const targetItem = result.data.find((item: any) => String(item.id) === String(purchaseId));
      if (!targetItem) throw new Error(`${type === 'purchase' ? 'License' : 'Sale'} not found`);
      setData(targetItem);
      setEditedData({ ...targetItem });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setError(null);
      const endpoint = type === 'purchase' ? `/licenses/${purchaseId}` : `/sales/${purchaseId}`;
      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedData),
      });
      const result = await response.json();
      if (!result.success) throw new Error(result.error || `Failed to update ${type}`);
      
      setData(editedData);
      setIsEditing(false);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 top-0 left-0 w-full h-full bg-black/50 backdrop-blur-[0.5px] flex items-center justify-center z-[9999] p-4 md:p-8 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl p-6 md:p-8 w-full max-w-2xl overflow-auto h-full max-h-[90vh] shadow-2xl transition-all duration-300 scale-in-center">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Manage {type === 'purchase' ? 'License' : 'Sale'}</h2>
          <div className="flex items-center gap-4">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                title="Edit"
              >
                <Edit2 className="h-5 w-5" />
              </button>
            ) : (
              <>
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="p-2 rounded-full bg-green-50 text-green-600 hover:bg-green-100 transition-colors disabled:opacity-50"
                  title="Save"
                >
                  <Check className="h-5 w-5" />
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditedData({ ...data });
                  }}
                  className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                  title="Cancel"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </>
            )}
            <button 
              onClick={onClose} 
              type="button" 
              className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 border border-red-100 animate-pulse">
            {error}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            <div className="space-y-5">
              <div className="bg-blue-50/50 p-5 rounded-xl border border-blue-100 space-y-4">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Invoice Number</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedData.invoice_no || ''}
                      onChange={(e) => setEditedData({ ...editedData, invoice_no: e.target.value })}
                      className="w-full text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  ) : (
                    <p className="text-base font-semibold text-blue-800 bg-blue-100/50 px-4 py-3 rounded-xl border border-blue-200">{data.invoice_no || 'N/A'}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">{type === 'purchase' ? 'Vendor' : 'Client'}</label>
                  <p className="text-base font-medium text-gray-900 bg-white/80 px-4 py-3 rounded-xl border border-gray-200">{type === 'purchase' ? data.vendor : data.client_name}</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Item Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedData.tool_name || ''}
                      onChange={(e) => setEditedData({ ...editedData, tool_name: e.target.value })}
                      className="w-full text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  ) : (
                    <p className="text-base font-medium text-gray-900 bg-white/80 px-4 py-3 rounded-xl border border-gray-200">{data.tool_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">{type === 'purchase' ? 'Purchase' : 'Sale'} Quantity</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedData.quantity || editedData.purchased_quantity || 0}
                      onChange={(e) => setEditedData({ ...editedData, quantity: parseInt(e.target.value) })}
                      className="w-full text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  ) : (
                    <p className="text-base font-medium text-gray-900 bg-white/80 px-4 py-3 rounded-xl border border-gray-200">{data.quantity || data.purchased_quantity}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">{type === 'purchase' ? 'Purchase' : 'Sale'} Date</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={formatDateForInput(type === 'purchase' ? editedData.purchase_date : editedData.sale_date)}
                        onChange={(e) => setEditedData({ ...editedData, [type === 'purchase' ? 'purchase_date' : 'sale_date']: e.target.value })}
                        className="w-full text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                    ) : (
                      <p className="text-base font-medium text-gray-900 bg-white/80 px-4 py-3 rounded-xl border border-gray-200">
                        {formatDateDisplay(type === 'purchase' ? data.purchase_date : data.sale_date)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Expiration Date</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={formatDateForInput(editedData.expiry_date || editedData.expiration_date)}
                        onChange={(e) => setEditedData({ ...editedData, expiration_date: e.target.value, expiry_date: e.target.value })}
                        className="w-full text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                    ) : (
                      <p className="text-base font-medium text-gray-900 bg-white/80 px-4 py-3 rounded-xl border border-gray-200">
                        {formatDateDisplay(data.expiry_date || data.expiration_date)}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-widest border-l-4 border-blue-600 pl-3">{type === 'purchase' ? 'Purchase' : 'Sale'} Details (INR)</h3>
                <div className="space-y-4 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 shadow-inner">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600 uppercase">Per Unit</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(type === 'purchase' ? data.cost_per_user : (data.selling_amount / data.quantity))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-100/50">
                    <span className="text-sm font-medium text-gray-600 uppercase">Subtotal</span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(type === 'purchase' ? (editedData.purchase_amount || (editedData.cost_per_user * (editedData.purchased_quantity || editedData.quantity || 1))) : editedData.selling_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-100/50">
                    <span className="text-sm font-medium text-gray-600 uppercase">
                      {getGSTLabel(data.gst_treatment)}
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(type === 'purchase' ? (Number(editedData.purchase_gst) || (type === 'purchase' ? (Number(editedData.purchase_amount) || (Number(editedData.cost_per_user) * (Number(editedData.purchased_quantity) || Number(editedData.quantity) || 1))) * getGSTRate(data.gst_treatment) : 0)) : (Number(editedData.selling_gst) || (Number(editedData.selling_amount) * getGSTRate(data.gst_treatment))))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t-2 border-blue-200">
                    <span className="text-base font-bold text-blue-900 uppercase tracking-wider">Total</span>
                    <span className="text-2xl font-black text-blue-700">
                      {formatCurrency(
                        type === 'purchase'
                          ? ((Number(editedData.purchase_amount) || (Number(editedData.cost_per_user) * (Number(editedData.purchased_quantity) || Number(editedData.quantity) || 1))) + (Number(editedData.purchase_gst) || (Number(editedData.purchase_amount) || (Number(editedData.cost_per_user) * (Number(editedData.purchased_quantity) || Number(editedData.quantity) || 1))) * getGSTRate(data.gst_treatment)))
                          : (Number(editedData.total_selling_price) || (Number(editedData.selling_amount) + (Number(editedData.selling_gst) || (Number(editedData.selling_amount) * getGSTRate(data.gst_treatment)))))
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageLicenseModal;