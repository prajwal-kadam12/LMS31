import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, IndianRupee, Calendar, Building, Users, AlertCircle, FileText } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import { getApiBaseUrl } from '../utils/api';
import { formatCurrency as formatCurrencyUtil } from '../utils/currency';

interface LicenseDetail {
  id: string;
  serial_no: string;
  client_id: string;
  invoice_no: string;
  tool_name: string;
  make: string;
  model: string;
  version: string;
  vendor: string;
  cost_per_user: number;
  quantity: number;
  purchased_quantity: number;
  total_cost: number;
  total_cost_inr: number;
  currency_code?: string;
  purchase_date: string;
  expiration_date: string;
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  bill_path?: string;
  created_at?: string;
  updated_at?: string;
}

interface Sale {
  id: string;
  client_name?: string;
  quantity: number;
  selling_amount: number;
  total_selling_price: number;
  expiry_date: string;
  sale_date: string;
}

function LicenseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [license, setLicense] = useState<LicenseDetail | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLicenseDetail();
    fetchRelatedSales();
  }, [id]);

  const fetchLicenseDetail = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/licenses`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.success && result.data) {
        const foundLicense = result.data.find((license: any) => license.id === id);
        if (foundLicense) {
          setLicense(foundLicense);
        } else {
          setError('License not found');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch license');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedSales = async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/sales`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      if (result.success && result.data) {
        const relatedSales = result.data.filter((sale: any) => sale.purchase_id === id);
        // Sort sales by created_at ascending (oldest first) to match client page sequence
        relatedSales.sort((a: any, b: any) => new Date(a.created_at || a.sale_date).getTime() - new Date(b.created_at || b.sale_date).getTime());
        setSales(relatedSales);
      }
    } catch (err) {
      console.error('Failed to fetch sales:', err);
    }
  };

  const getLicenseStatus = (expirationDate: string) => {
    const today = new Date();
    const expDate = new Date(expirationDate);
    const daysUntilExpiration = differenceInDays(expDate, today);

    if (daysUntilExpiration < 0) {
      return { status: 'expired', label: 'Expired', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' };
    } else if (daysUntilExpiration <= 30) {
      return { status: 'expiring-soon', label: 'Expiring Soon', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' };
    }
    return { status: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !license) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-900 py-12 px-4">
        <button
          onClick={() => navigate('/licenses')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 dark:text-blue-400"
        >
          <ChevronLeft className="h-5 w-5" />
          Back to Licenses
        </button>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-200">{error || 'License not found'}</p>
        </div>
      </div>
    );
  }

  const licenseStatus = getLicenseStatus(license.expiration_date);
  const expirationDate = new Date(license.expiration_date);
  const daysUntilExpiration = differenceInDays(expirationDate, new Date());

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/licenses')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 dark:text-blue-400 dark:hover:text-blue-300"
        >
          <ChevronLeft className="h-5 w-5" />
          Back to Licenses
        </button>

        {/* Header Section */}
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {license.tool_name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Invoice: {license.invoice_no}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${licenseStatus.color}`}>
              {licenseStatus.label}
            </span>
          </div>

          {/* Key Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Purchase Cost */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <IndianRupee className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Purchase Cost</span>
              </div>
              <div className="flex flex-col">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ₹ {(license.total_cost_inr || 0).toLocaleString('en-IN')}
                </p>
                {license.currency_code !== 'INR' && license.total_cost && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    ({license.currency_code === 'USD' ? '$' : (license.currency_code || '$')} {(Number(license.total_cost) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                  </p>
                )}
              </div>
            </div>

            {/* Expiry Date */}
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Expiry Date</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {format(parseISO(license.expiration_date), 'MMM d, yyyy')}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {daysUntilExpiration < 0
                  ? `Expired ${Math.abs(daysUntilExpiration)} days ago`
                  : `${daysUntilExpiration} days remaining`}
              </p>
            </div>

            {/* Purchase Date */}
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Purchase Date</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {format(parseISO(license.purchase_date), 'MMM d, yyyy')}
              </p>
            </div>

            {/* Quantity */}
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Quantity</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {license.purchased_quantity || license.quantity}
              </p>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Product Info */}
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Product Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Vendor</label>
                <p className="text-lg text-gray-900 dark:text-white mt-1">{license.vendor || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Item Name</label>
                <p className="text-lg text-gray-900 dark:text-white mt-1">{license.tool_name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Cost Per Unit</label>
                <div className="flex flex-col mt-1">
                  <p className="text-lg text-gray-900 dark:text-white">
                    ₹ {(license.currency_code === 'INR' ? (license.cost_per_user || 0) : (license.total_cost_inr / (license.purchased_quantity || license.quantity || 1))).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </p>
                  {license.currency_code !== 'INR' && license.cost_per_user && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                      ({license.currency_code === 'USD' ? '$' : (license.currency_code || '$')} {(Number(license.cost_per_user) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Client Info */}
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Building className="h-6 w-6" />
              Client Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Client Name</label>
                <p className="text-lg text-gray-900 dark:text-white mt-1">{license.client_name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</label>
                <p className="text-lg text-gray-900 dark:text-white mt-1">{license.client_email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Phone</label>
                <p className="text-lg text-gray-900 dark:text-white mt-1">{license.client_phone || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sales History */}
        {sales.length > 0 && (
          <div className="bg-white dark:bg-dark-800 rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Sales History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100 dark:bg-dark-700">
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Client</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Quantity</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Original Cost/Unit</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Selling Amount</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Total Price</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Sale Date</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">Expiry Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id} className="border-t border-gray-200 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700">
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{sale.client_name || 'N/A'}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{sale.quantity}</td>
                      <td className="px-6 py-4 text-sm font-medium text-blue-600 dark:text-blue-400">
                        {license.currency_code === 'INR' ? '₹' : '$'}{' '}
                        {license.currency_code === 'INR'
                          ? (license.cost_per_user || 0).toLocaleString('en-IN')
                          : (license.cost_per_user || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">₹{(sale.selling_amount || 0).toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">₹{(sale.total_selling_price || 0).toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                        {format(parseISO(sale.sale_date), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                        {format(parseISO(sale.expiry_date), 'MMM d, yyyy')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {sales.length === 0 && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <p className="text-blue-800 dark:text-blue-200">No sales records found for this license</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LicenseDetail;
