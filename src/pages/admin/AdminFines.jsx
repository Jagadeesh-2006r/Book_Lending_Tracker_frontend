import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FileText, CheckCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminFines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchFines(); }, []);

  const fetchFines = async () => {
    try {
      setLoading(true);
      const res = await api.get('/fines');
      setFines(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleMarkPaid = async (id) => {
    try { await api.put(`/fines/${id}/pay`); fetchFines(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Fines Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);
    autoTable(doc, {
      startY: 35,
      head: [['User', 'Email', 'Book', 'Amount', 'Status', 'Date']],
      body: fines.map(f => [
        f.user_name, f.user_email, f.book_title,
        `Rs. ${parseFloat(f.amount).toFixed(2)}`,
        f.paid_status,
        new Date(f.created_at).toLocaleDateString(),
      ]),
    });
    const unpaid = fines.filter(f => f.paid_status === 'UNPAID').reduce((s, f) => s + parseFloat(f.amount), 0);
    doc.text(`Total Unpaid: Rs. ${unpaid.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save('fines-report.pdf');
  };

  const unpaidTotal = fines.filter(f => f.paid_status === 'UNPAID').reduce((s, f) => s + parseFloat(f.amount), 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Fines Management</h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {unpaidTotal > 0 && <span style={{ color: 'var(--danger-color)', fontWeight: 600 }}>Unpaid: Rs. {unpaidTotal.toFixed(2)}</span>}
          <button className="btn glass" onClick={exportPDF} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={16} /> Export PDF
          </button>
        </div>
      </div>

      {loading ? <p>Loading...</p> : (
        <div className="table-container glass">
          <table>
            <thead>
              <tr><th>User</th><th>Book</th><th>Amount</th><th>Status</th><th>Date</th><th>Action</th></tr>
            </thead>
            <tbody>
              {fines.map(f => (
                <tr key={f.id}>
                  <td>{f.user_name}<br /><span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.user_email}</span></td>
                  <td>{f.book_title}</td>
                  <td style={{ fontWeight: 600, color: 'var(--danger-color)' }}>Rs. {parseFloat(f.amount).toFixed(2)}</td>
                  <td>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', background: f.paid_status === 'PAID' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: f.paid_status === 'PAID' ? 'var(--success-color)' : 'var(--danger-color)' }}>
                      {f.paid_status}
                    </span>
                  </td>
                  <td>{new Date(f.created_at).toLocaleDateString()}</td>
                  <td>
                    {f.paid_status === 'UNPAID' && (
                      <button className="btn" style={{ background: 'transparent', color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.6rem', fontSize: '0.85rem' }} onClick={() => handleMarkPaid(f.id)}>
                        <CheckCircle size={16} /> Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {fines.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No fines found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminFines;
