import React, { useState, useMemo } from 'react';
import { useLocalization } from '../../context/LocalizationContext';
import { Product } from '../../types';
import Input from '../../components/Input';
import Button from '../../components/Button';
import { ICONS } from '../../constants';
import IconButton from '../../components/IconButton';
import AddProductModal from '../../components/AddProductModal';

const MOCK_PRODUCTS: Product[] = [
    { id: 'PROD-001', code: 'GS1-1001', name: 'Grade A Cotton Bale', description: 'High-quality Egyptian cotton.', price: 5000, taxRate: 0.14 },
    { id: 'PROD-002', code: 'GS1-2005', name: 'Logistics Service', description: 'Standard container shipping from Alexandria to Cairo.', price: 2500, taxRate: 0.14 },
    { id: 'PROD-003', code: 'EGS-4555', name: 'Manufacturing Part X', description: 'Steel component for industrial use.', price: 750, taxRate: 0.14 },
    { id: 'PROD-004', code: 'SERV-001', name: 'Consulting Hour', description: 'Business process consulting.', price: 1000, taxRate: 0.05 },
];

const ProductsServicesPage: React.FC = () => {
  const { t } = useLocalization();
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const handleAddProduct = (newProductData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
        ...newProductData,
        id: `PROD-${(products.length + 1).toString().padStart(3, '0')}`,
    };
    setProducts(prev => [newProduct, ...prev]);
  };

  return (
    <>
      <div className="w-full animate-fade-in-up">
        <div className="bg-surface dark:bg-dark-surface p-4 sm:p-6 rounded-lg border border-border dark:border-dark-border">
          {/* Header */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
            <div className="w-full sm:max-w-xs">
              <Input
                id="searchProducts"
                label=""
                icon={ICONS.search}
                placeholder={t('searchProducts')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button icon={ICONS.add} className="w-full sm:w-auto" onClick={() => setIsModalOpen(true)}>
              {t('addProduct')}
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left rtl:text-right text-text-secondary dark:text-dark-text-secondary">
              <thead className="text-xs text-text-secondary dark:text-dark-text-secondary uppercase bg-background dark:bg-dark-background">
                <tr>
                  <th scope="col" className="px-6 py-3">{t('productCode')}</th>
                  <th scope="col" className="px-6 py-3">{t('productName')}</th>
                  <th scope="col" className="px-6 py-3">{t('productDescription')}</th>
                  <th scope="col" className="px-6 py-3">{t('productPrice')}</th>
                  <th scope="col" className="px-6 py-3 text-center">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-border dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-background">
                    <td className="px-6 py-4 font-mono">{product.code}</td>
                    <th scope="row" className="px-6 py-4 font-medium text-text-primary dark:text-dark-text-primary whitespace-nowrap">{product.name}</th>
                    <td className="px-6 py-4">{product.description}</td>
                    <td className="px-6 py-4 font-mono">{product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <IconButton tooltip={t('edit')}>{ICONS.pencil}</IconButton>
                        <IconButton tooltip={t('delete')}>{ICONS.trash}</IconButton>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="text-center py-10">
                      <p className="font-semibold">{t('noProductsFound')}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <AddProductModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddProduct={handleAddProduct}
      />
    </>
  );
};

export default ProductsServicesPage;