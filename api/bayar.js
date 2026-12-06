module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metode tidak diizinkan' });
  }

  const { nama, email, telepon, total } = req.body;
  const serverKey = process.env.MIDTRANS_SERVER_KEY;

  if (!serverKey) {
    return res.status(500).json({ error: 'Server Key belum terbaca di Vercel' });
  }

  const authString = Buffer.from(serverKey + ':').toString('base64');
  const urlMidtrans =
    'https://' +
    'app.sandbox.' +
    'midtrans.com' +
    '/snap/v1/transactions';

  const parameter = {
    transaction_details: {
      order_id: 'BUAH-' + Date.now(),
      gross_amount: Number(total)
    },
    customer_details: {
      first_name: nama,
      email: email || 'pembeli@buahkita.id',
      phone: telepon || '08123456789'
    }
  };

  try {
    const response = await fetch(urlMidtrans, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Basic ' + authString
      },
      body: JSON.stringify(parameter)
    });

    const data = await response.json();
    
    if (!response.ok) {
      return res.status(response.status).json({ error: data });
    }

    return res.status(200).json({ token: data.token });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
