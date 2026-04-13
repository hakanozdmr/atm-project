import React, { useState, useEffect, useCallback } from 'react';
import transactionService from '../../services/transactionService';
import './Customer.css';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage]                 = useState(0);
  const [totalPages, setTotalPages]     = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState('ALL');

  const fetchTransactions = useCallback(async (currentPage) => {
    setLoading(true);
    try {
      const res = await transactionService.getTransactionHistory(currentPage, 10);
      const data = res.data.data;
      setTransactions(data.content || []);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch {
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(page); }, [page, fetchTransactions]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('tr-TR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const txIcon  = (type) => ({ DEPOSIT: '⬆️', WITHDRAWAL: '⬇️', TRANSFER: '↗️' }[type] || '💳');
  const txClass = (type) => ({ DEPOSIT: 'tx-deposit', WITHDRAWAL: 'tx-withdrawal', TRANSFER: 'tx-transfer' }[type] || '');
  const txSign  = (type) => (type === 'DEPOSIT' ? '+' : '-');

  const filtered = filter === 'ALL' ? transactions
    : transactions.filter(t => t.transactionType === filter);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>İşlem Geçmişi</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Toplam {totalElements} işlem
          </p>
        </div>

        {/* Filter buttons */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['ALL', 'DEPOSIT', 'WITHDRAWAL', 'TRANSFER'].map(f => (
            <button
              key={f}
              className={`btn-atm btn-outline ${filter === f ? 'active-filter' : ''}`}
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.8rem',
                ...(filter === f ? { borderColor: 'var(--accent-red)', color: 'var(--accent-red)' } : {})
              }}
              onClick={() => setFilter(f)}
            >
              {{ ALL: '📋 Tümü', DEPOSIT: '⬆️ Yatırma', WITHDRAWAL: '⬇️ Çekme', TRANSFER: '↗️ Havale' }[f]}
            </button>
          ))}
        </div>
      </div>

      <div className="atm-card">
        {loading ? (
          <div className="spinner" />
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span>📭</span>
            <p>Bu kategoride işlem bulunamadı.</p>
          </div>
        ) : (
          <table className="atm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>İşlem Türü</th>
                <th>Açıklama</th>
                <th>Tutar</th>
                <th>Sonraki Bakiye</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((tx, idx) => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {page * 10 + idx + 1}
                  </td>
                  <td>
                    <span className={txClass(tx.transactionType)} style={{ fontWeight: 500 }}>
                      {txIcon(tx.transactionType)} {tx.transactionTypeDescription}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '220px' }}>
                    {tx.description}
                    {tx.targetAccountNumber && (
                      <span style={{ display: 'block', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                        {tx.targetAccountNumber}
                      </span>
                    )}
                  </td>
                  <td className={txClass(tx.transactionType)} style={{ fontWeight: 600 }}>
                    {txSign(tx.transactionType)}₺{parseFloat(tx.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    ₺{parseFloat(tx.balanceAfter).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {formatDate(tx.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
            <button onClick={() => setPage(p => p - 1)} disabled={page === 0}>‹</button>

            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const pageNum = Math.max(0, Math.min(page - 2, totalPages - 5)) + i;
              return (
                <button
                  key={pageNum}
                  className={page === pageNum ? 'active' : ''}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum + 1}
                </button>
              );
            })}

            <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>›</button>
            <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
