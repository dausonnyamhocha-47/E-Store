// Payments Page Script
let allPayments = [];
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    loadPayments();
});

async function loadPayments() {
    try {
        const query = `?page=${currentPage}&limit=${itemsPerPage}`;
        const response = await getUserPayments(query);

        if (response.success) {
            allPayments = response.data;
            displayPayments(allPayments);
            displayPagination(response.pagination);
            document.getElementById('paymentsContent').style.display = 'block';
            document.getElementById('noPaymentsMessage').style.display = 'none';
        } else {
            document.getElementById('noPaymentsMessage').style.display = 'block';
            document.getElementById('paymentsContent').style.display = 'none';
        }
    } catch (error) {
        console.error('Error loading payments:', error);
        document.getElementById('noPaymentsMessage').style.display = 'block';
        document.getElementById('paymentsContent').style.display = 'none';
    }
}

function displayPayments(payments) {
    const tableBody = document.getElementById('paymentsTableBody');
    
    if (payments.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No payments found</td></tr>';
        return;
    }

    tableBody.innerHTML = payments.map(payment => `
        <tr>
            <td><code>${truncate(payment.transaction_id, 20)}</code></td>
            <td>${payment.order_number}</td>
            <td>$${parseFloat(payment.amount).toFixed(2)}</td>
            <td>${formatPaymentMethod(payment.payment_method)}</td>
            <td>
                <span class="payment-status ${payment.payment_status}">
                    ${formatPaymentStatus(payment.payment_status)}
                </span>
            </td>
            <td>${formatDate(payment.created_at)}</td>
            <td>
                <button class="btn btn-primary" onclick="viewPaymentDetails(${payment.payment_id})">
                    View Details
                </button>
            </td>
        </tr>
    `).join('');
}

function displayPagination(pagination) {
    const paginationDiv = document.getElementById('paymentsPagination');
    let html = '';

    // Previous button
    if (pagination.current_page > 1) {
        html += `<button class="page-number" onclick="goToPage(${pagination.current_page - 1})">← Previous</button>`;
    }

    // Page numbers
    for (let i = 1; i <= pagination.total_pages; i++) {
        if (i === pagination.current_page) {
            html += `<button class="page-number active">${i}</button>`;
        } else {
            html += `<button class="page-number" onclick="goToPage(${i})">${i}</button>`;
        }
    }

    // Next button
    if (pagination.current_page < pagination.total_pages) {
        html += `<button class="page-number" onclick="goToPage(${pagination.current_page + 1})">Next →</button>`;
    }

    paginationDiv.innerHTML = html;
}

async function viewPaymentDetails(paymentId) {
    try {
        const response = await getPaymentDetails(paymentId);
        
        if (response.success) {
            const payment = response.data;
            const detailsDiv = document.getElementById('paymentDetails');
            
            detailsDiv.innerHTML = `
                <div class="payment-detail-card">
                    <div class="detail-row">
                        <label>Transaction ID:</label>
                        <span>${payment.transaction_id}</span>
                    </div>
                    <div class="detail-row">
                        <label>Order ID:</label>
                        <span>${payment.order_id}</span>
                    </div>
                    <div class="detail-row">
                        <label>Payment Method:</label>
                        <span>${formatPaymentMethod(payment.payment_method)}</span>
                    </div>
                    <div class="detail-row">
                        <label>Amount:</label>
                        <span style="font-weight: bold; color: var(--primary-color);">$${parseFloat(payment.amount).toFixed(2)}</span>
                    </div>
                    <div class="detail-row">
                        <label>Status:</label>
                        <span>
                            <span class="payment-status ${payment.payment_status}">
                                ${formatPaymentStatus(payment.payment_status)}
                            </span>
                        </span>
                    </div>
                    <div class="detail-row">
                        <label>Payment Date:</label>
                        <span>${formatDate(payment.created_at)}</span>
                    </div>
                    <div class="detail-row">
                        <label>Reference:</label>
                        <span>${payment.payment_reference || 'N/A'}</span>
                    </div>
                    ${payment.payment_method === 'bank_transfer' ? `
                        <div class="bank-transfer-info" style="margin-top: 1.5rem; padding: 1rem; background-color: var(--light-color); border-radius: 4px;">
                            <p><strong>Bank Transfer Instructions:</strong></p>
                            <p>Please transfer the amount to:</p>
                            <p>Bank: City Bank</p>
                            <p>Account: 1234567890</p>
                            <p>Reference: ${payment.transaction_id}</p>
                        </div>
                    ` : ''}
                </div>
            `;
            
            // Show refund button for completed payments only
            const refundBtn = document.getElementById('refundBtn');
            if (payment.payment_status === 'completed') {
                refundBtn.style.display = 'block';
                refundBtn.onclick = () => initiateRefund(paymentId);
            } else {
                refundBtn.style.display = 'none';
            }
            
            document.getElementById('paymentModal').style.display = 'flex';
        }
    } catch (error) {
        console.error('Error fetching payment details:', error);
        alert('Failed to load payment details');
    }
}

async function initiateRefund(paymentId) {
    const reason = prompt('Please enter the reason for refund (optional):');
    
    if (reason !== null) {
        try {
            const response = await refundPayment(paymentId, reason);
            
            if (response.success) {
                alert('Refund request submitted successfully. You will be refunded within 5-7 business days.');
                closePaymentModal();
                loadPayments();
            }
        } catch (error) {
            console.error('Error processing refund:', error);
            alert('Failed to process refund');
        }
    }
}

function filterPayments() {
    const statusFilter = document.getElementById('statusFilter').value;
    const methodFilter = document.getElementById('methodFilter').value;
    
    let filtered = allPayments;
    
    if (statusFilter) {
        filtered = filtered.filter(p => p.payment_status === statusFilter);
    }
    
    if (methodFilter) {
        filtered = filtered.filter(p => p.payment_method === methodFilter);
    }
    
    displayPayments(filtered);
}

function goToPage(page) {
    currentPage = page;
    loadPayments();
}

function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}

// Utility functions
function formatPaymentMethod(method) {
    const methods = {
        'credit_card': '💳 Credit Card',
        'debit_card': '🏦 Debit Card',
        'bank_transfer': '🏧 Bank Transfer',
        'mobile_wallet': '📱 Mobile Wallet',
        'paypal': '🔵 PayPal',
        'cash_on_delivery': '💵 Cash on Delivery',
        'tanzania_mobile_money': '🇹🇿 Tanzania Mobile Money'
    };
    return methods[method] || method;
}

function formatPaymentStatus(status) {
    const statuses = {
        'completed': 'Completed',
        'pending': 'Pending',
        'pending_on_delivery': 'Pending (COD)',
        'failed': 'Failed',
        'refunded': 'Refunded'
    };
    return statuses[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function truncate(str, length) {
    return str.length > length ? str.substring(0, length) + '...' : str;
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('paymentModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
};
