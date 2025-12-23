import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
// Add this CSS style block here
const styles = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }
`;

// Inject the styles into the document head
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}
const supabaseUrl = 'https://oacqcngsdwlqynbausyk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9hY3FjbmdzZHdscXluYmF1c3lrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc2MTI4NzksImV4cCI6MjA3MzE4ODg3OX0.H7WZiF6ntY6FKNxdJPrsyGe_lThHoVoUD4pCLeSzueE';
const supabase = createClient(supabaseUrl, supabaseKey);

const RentalCarApp = () => {
// View state management
  const [selectedCar, setSelectedCar] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showReservations, setShowReservations] = useState(false);
  const [showClients, setShowClients] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [showFreePeriods, setShowFreePeriods] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showCharges, setShowCharges] = useState(false);
  const [showChargeForm, setShowChargeForm] = useState(false);
  const [showCarManagement, setShowCarManagement] = useState(false);
 const [showCarForm, setShowCarForm] = useState(false);
 const [showDocuments, setShowDocuments] = useState(false);
const [showDocumentForm, setShowDocumentForm] = useState(false);
  const [selectedYear, setSelectedYear] = useState('all');
const [editingDocument, setEditingDocument] = useState(null);
  const [editingCharge, setEditingCharge] = useState(null);
const [isLoggedIn, setIsLoggedIn] = useState(false);
const [selectedAnalyticsCar, setSelectedAnalyticsCar] = useState('all');
const [selectedAnalyticsYear, setSelectedAnalyticsYear] = useState('all');

  // Edit state management
  const [editingReservation, setEditingReservation] = useState(null);
  const [editingClient, setEditingClient] = useState(null);
  const [editingCar, setEditingCar] = useState(null);
  
  // Data state management
  const [bookings, setBookings] = useState({});
  const [clients, setClients] = useState([]);
  const [charges, setCharges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState({
  cars: false,
  bookings: false,
  clients: false,
  charges: false,
  documents: false,
  oilChanges: false
});
  
  // Form state management
  const [selectedDates, setSelectedDates] = useState({ start: '', end: '' });
  const [customerInfo, setCustomerInfo] = useState({ 
    name: '', email: '', phone: '', arrivalTime: '', departureTime: '', remarks: '' 
  });
  const [chargeFormData, setChargeFormData] = useState({
  description: '', date: '', amount: 0, carId: '', carName: '', plateNumber: '', remarks: '', category: 'maintenance'
});
 const [clientFormData, setClientFormData] = useState({
  clientName: '', phone: '', ice: '', carName: '', plateNumber: '', startDate: '', startTime: '', endDate: '', endTime: '',
  totalAmount: 0, advancePayment: 0, fullPayment: false, remarks: ''
});
const [carFormData, setCarFormData] = useState({
  name: '', plate_number: '', price: 0, seats: 5, fuel: 'Gasoline', photos: []
});
const [photoFiles, setPhotoFiles] = useState([]);
const [photoPreviewUrls, setPhotoPreviewUrls] = useState([]);

const [documentFormData, setDocumentFormData] = useState({
  carId: '', carName: '', plateNumber: '', documentType: '', startDate: '', endDate: '', file: null, fileName: ''
});
const [oilChangeFormData, setOilChangeFormData] = useState({
  carId: '', carName: '', plateNumber: '', date: '', location: '', 
  currentKm: 0, itemsChanged: '', cost: 0, nextServiceKm: 0, remarks: ''
});
  
  // Filter state management
  const [filterDates, setFilterDates] = useState({ start: '', end: '' });
  // Client Management filters
const [clientSearchTerm, setClientSearchTerm] = useState('');
const [clientCarFilter, setClientCarFilter] = useState('');
const [clientPaymentFilter, setClientPaymentFilter] = useState('all');
const [clientStatusFilter, setClientStatusFilter] = useState('all');
const [clientDateFilter, setClientDateFilter] = useState({ start: '', end: '' });
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

// Car data - now loaded from database
const [cars, setCars] = useState([]);
const [documents, setDocuments] = useState([]);
const [oilChanges, setOilChanges] = useState([]);
const [showOilChanges, setShowOilChanges] = useState(false);
const [invoices, setInvoices] = useState([]);
const [showInvoices, setShowInvoices] = useState(false);
const [editingInvoice, setEditingInvoice] = useState(null);
const [showInvoiceEditForm, setShowInvoiceEditForm] = useState(false);
const [invoiceEditFormData, setInvoiceEditFormData] = useState({
  invoice_number: '',
  client_name: '',
  client_phone: '',
  car_name: '',
  plate_number: '',
  start_date: '',
  end_date: '',
  rental_days: 0,
  price_per_day: 0,
  subtotal: 0,
  tva_amount: 0,
  total_amount: 0
});
const [selectedInvoice, setSelectedInvoice] = useState(null);
const [showOilChangeForm, setShowOilChangeForm] = useState(false);
const [editingOilChange, setEditingOilChange] = useState(null);
const [dismissedAlerts, setDismissedAlerts] = useState({});

// Client database operations
 const loadClients = async () => {
  try {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('start_date', { ascending: false });
    
    if (error) {
      console.error('Error loading clients:', error);
      return false;
    }
    
    setClients(data || []);
    setDataLoaded(prev => ({...prev, clients: true}));
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};
  const saveClient = async (clientData) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clients')
        .insert([{
          client_name: clientData.clientName,
          phone: clientData.phone || null,
		  ice: clientData.ice || null, // 👈 ADD THIS
          car_name: clientData.carName,
          start_date: clientData.startDate,
          start_time: clientData.startTime || null,
          end_date: clientData.endDate,
          end_time: clientData.endTime || null,
          total_amount: clientData.totalAmount || 0,
          advance_payment: clientData.advancePayment || 0,
          full_payment: clientData.fullPayment || false,
          remarks: clientData.remarks || null
        }])
        .select();
      
      if (error) {
        console.error('Error saving client:', error);
        alert('Error saving client to database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateClient = async (clientData) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('clients')
        .update({
          client_name: clientData.clientName,
          phone: clientData.phone,
		  ice: clientData.ice || null, // 👈 ADD THIS
          car_name: clientData.carName,
          start_date: clientData.startDate,
          start_time: clientData.startTime,
          end_date: clientData.endDate,
          end_time: clientData.endTime,
          total_amount: clientData.totalAmount || 0,
          advance_payment: clientData.advancePayment || 0,
          full_payment: clientData.fullPayment || false,
		  remarks: clientData.remarks || null
        })
        .eq('id', editingClient.id);
      
      if (error) {
        console.error('Error updating client:', error);
        alert('Error updating client in database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (clientId) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', clientId);
      
      if (error) {
        console.error('Error deleting client:', error);
        alert('Error deleting client from database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };
// Charges database operations
 const loadCharges = async () => {
  try {
    setLoading(true);
    
    const { data, error } = await supabase
      .from('charges')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) {
      console.error('Error loading charges:', error);
      return false;
    }
    
    console.log('Charges loaded:', data);
    setCharges(data || []);
    setDataLoaded(prev => ({...prev, charges: true}));
    return true;
  } catch (error) {
    console.error('Network error loading charges:', error);
    setCharges([]);
    return false;
  } finally {
    setLoading(false);
  }
};
  const saveCharge = async (chargeData) => {
  try {
    setLoading(true);
    
    // Debug: Log what we're sending
    console.log('Saving charge data:', chargeData);
    
    // Prepare the data with proper validation - REMOVE the id field completely
    const dataToInsert = {
      description: chargeData.description || '',
      date: chargeData.date || '',
      amount: parseFloat(chargeData.amount) || 0,
      car_id: chargeData.carId || null, // This can be null for general expenses
      car_name: chargeData.carName || null,
      plate_number: chargeData.plateNumber || null,
      remarks: chargeData.remarks || null,
      category: chargeData.category || 'maintenance'
    };
    
    // Validate required fields
    if (!dataToInsert.description.trim()) {
      alert('Description is required');
      return false;
    }
    
    if (!dataToInsert.date) {
      alert('Date is required');
      return false;
    }
    
    if (dataToInsert.amount <= 0) {
      alert('Amount must be greater than 0');
      return false;
    }
    
    console.log('Processed data to insert:', dataToInsert);
    
    const { data, error } = await supabase
      .from('charges')
      .insert([dataToInsert])
      .select();
    
    if (error) {
      console.error('Supabase error:', error);
      alert(`Error saving charge: ${error.message}`);
      return false;
    }
    
    console.log('Charge saved successfully:', data);
    return true;
  } catch (error) {
    console.error('Network error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
  const updateCharge = async (chargeData) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('charges')
        .update({
          description: chargeData.description,
          date: chargeData.date,
          amount: chargeData.amount,
          car_id: chargeData.carId || null,
          car_name: chargeData.carName || null,
          remarks: chargeData.remarks || null,
          category: chargeData.category
        })
        .eq('id', editingCharge.id);
      
      if (error) {
        console.error('Error updating charge:', error);
        alert('Error updating charge in database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteCharge = async (chargeId) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('charges')
        .delete()
        .eq('id', chargeId);
      
      if (error) {
        console.error('Error deleting charge:', error);
        alert('Error deleting charge from database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };
// Document database operations
const loadDocuments = async () => {
  try {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error loading documents:', error);
      return false;
    }
    
    setDocuments(data || []);
    setDataLoaded(prev => ({...prev, documents: true}));
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};

const saveDocument = async (documentData) => {
  try {
    setLoading(true); 
    let fileUrl = '';
    let fileName = '';  // Move this declaration here
    // If there's a file to upload
    if (documentData.file) {
const fileExt = documentData.file.name.split('.').pop();
const cleanCarName = documentData.carName.replace(/[^a-zA-Z0-9]/g, '_');
const cleanDocType = documentData.documentType.replace(/[^a-zA-Z0-9]/g, '_');
fileName = `${cleanCarName}_${cleanDocType}_${Date.now()}.${fileExt}`;
      
      // Upload to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, documentData.file);
      
      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        alert('Error uploading file: ' + uploadError.message);
        return false;
      }
      
      // Get public URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);
      
      fileUrl = urlData.publicUrl;
    }
    
    const { data, error } = await supabase
      .from('documents')
      .insert([{
        car_id: documentData.carId,
        car_name: documentData.carName,
        document_type: documentData.documentType,
        start_date: documentData.startDate,
        end_date: documentData.endDate,
        file_url: fileUrl,
        file_name: fileName
      }])
      .select();
    
    if (error) {
      console.error('Error saving document:', error);
      alert('Error saving document to database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
const updateDocument = async (documentData) => {
  try {
    setLoading(true);
    
    let updateData = {
      document_type: documentData.documentType,
      start_date: documentData.startDate,
      end_date: documentData.endDate
    };
    
    // If there's a new file to upload
   if (documentData.file) {
  const fileExt = documentData.file.name.split('.').pop();
  const cleanCarName = documentData.carName.replace(/[^a-zA-Z0-9]/g, '_');
  const cleanDocType = documentData.documentType.replace(/[^a-zA-Z0-9]/g, '_');
  const fileName = `${cleanCarName}_${cleanDocType}_${Date.now()}.${fileExt}`;
      
      // Upload new file to Supabase storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, documentData.file);
      
      if (uploadError) {
        console.error('Error uploading file:', uploadError);
        alert('Error uploading file: ' + uploadError.message);
        return false;
      }
      
      // Get public URL for new file
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);
      
      updateData.file_url = urlData.publicUrl;
      updateData.file_name = fileName;
      
      // Delete old file if it exists
      if (editingDocument.file_name) {
        await supabase.storage
          .from('documents')
          .remove([editingDocument.file_name]);
      }
    }
    
    const { error } = await supabase
      .from('documents')
      .update(updateData)
      .eq('id', editingDocument.id);
    
    if (error) {
      console.error('Error updating document:', error);
      alert('Error updating document in database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
const deleteDocument = async (documentId) => {
  try {
    setLoading(true);
    
    // First get the document to find the file name
    const { data: doc, error: fetchError } = await supabase
      .from('documents')
      .select('file_name')
      .eq('id', documentId)
      .single();
    
    if (!fetchError && doc && doc.file_name) {
      // Delete file from storage
      await supabase.storage
        .from('documents')
        .remove([doc.file_name]);
    }
    
    // Delete document record from database
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId);
    
    if (error) {
      console.error('Error deleting document:', error);
      alert('Error deleting document from database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
// Oil Change database operations
const loadOilChanges = async () => {
  try {
    const { data, error } = await supabase
      .from('oil_changes')
      .select('*')
      .order('date', { ascending: false });
    
    if (error) {
      console.error('Error loading oil changes:', error);
      return false;
    }
    
    setOilChanges(data || []);
    setDataLoaded(prev => ({...prev, oilChanges: true}));
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};

const saveOilChange = async (oilChangeData) => {
  try {
    setLoading(true);
// DEBUG: Log what we're about to send
    console.log('Sending oil change data:', oilChangeData);
    
    const dataToInsert = {
      car_id: oilChangeData.carId || null,
      car_name: oilChangeData.carName || null,
      plate_number: oilChangeData.plateNumber || null,
      date: oilChangeData.date,
      location: oilChangeData.location || null,
      current_km: parseInt(oilChangeData.currentKm) || 0,
      items_changed: oilChangeData.itemsChanged || null,
      cost: parseFloat(oilChangeData.cost) || 0,
      next_service_km: parseInt(oilChangeData.nextServiceKm) || null,
      remarks: oilChangeData.remarks || null
    };
    
    console.log('Processed data:', dataToInsert);
    const { data, error } = await supabase
      .from('oil_changes')
      .insert([{
        car_id: oilChangeData.carId,
        car_name: oilChangeData.carName,
        plate_number: oilChangeData.plateNumber,
        date: oilChangeData.date,
        location: oilChangeData.location,
        current_km: oilChangeData.currentKm,
        items_changed: oilChangeData.itemsChanged,
        cost: oilChangeData.cost,
        next_service_km: oilChangeData.nextServiceKm,
        remarks: oilChangeData.remarks
      }])
      .select();
    
    if (error) {
      console.error('Error saving oil change:', error);
      alert('Error saving oil change to database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};

const updateOilChange = async (oilChangeData) => {
  try {
    setLoading(true);
    const { error } = await supabase
      .from('oil_changes')
      .update({
        date: oilChangeData.date,
        location: oilChangeData.location,
        current_km: oilChangeData.currentKm,
        items_changed: oilChangeData.itemsChanged,
        cost: oilChangeData.cost,
        next_service_km: oilChangeData.nextServiceKm,
        remarks: oilChangeData.remarks
      })
      .eq('id', editingOilChange.id);
    
    if (error) {
      console.error('Error updating oil change:', error);
      alert('Error updating oil change in database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};

const deleteOilChange = async (oilChangeId) => {
  try {
    setLoading(true);
    const { error } = await supabase
      .from('oil_changes')
      .delete()
      .eq('id', oilChangeId);
    
    if (error) {
      console.error('Error deleting oil change:', error);
      alert('Error deleting oil change from database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
// Invoice database operations
const loadInvoices = async () => {
  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error loading invoices:', error);
      return false;
    }
    
    setInvoices(data || []);
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};

const generateInvoiceNumber = async () => {
  const now = new Date();
  const year = now.getFullYear();
  
  try {
    // Get count of invoices this year
    const { data: yearInvoices, error, count } = await supabase
      .from('invoices')
      .select('id', { count: 'exact', head: false })
      .like('invoice_number', `%/${year}`);
    
    if (error) {
      console.error('Error counting invoices:', error);
    }
    
    // Use count + 1 as the invoice number
    const nextNumber = (count || 0) + 1;
    const paddedNumber = String(nextNumber).padStart(2, '0');
    
    // Add timestamp to ensure uniqueness
    const timestamp = now.getTime().toString().slice(-4);
    
    return `${paddedNumber}-${timestamp}/${year}`;
    
  } catch (error) {
    console.error('Error generating invoice number:', error);
    // Ultimate fallback - completely unique
    const uniqueId = Date.now().toString().slice(-6);
    return `INV-${uniqueId}/${year}`;
  }
};
const saveInvoice = async (invoiceData) => {
  try {
    setLoading(true);
    
    console.log('📝 Invoice data to save:', invoiceData);
    
    const { data, error } = await supabase
      .from('invoices')
      .insert([invoiceData])
      .select();
    
    if (error) {
      console.error('❌ Supabase error:', error);
      alert('Erreur d\'enregistrement: ' + error.message);
      return null;
    }
    
    if (!data || data.length === 0) {
      console.error('❌ No data returned');
      return null;
    }
    
    console.log('✅ Invoice saved:', data[0]);
    return data[0];
    
  } catch (error) {
    console.error('❌ Exception:', error);
    alert('Erreur: ' + error.message);
    return null;
  } finally {
    setLoading(false);
  }
};
const updateInvoice = async (invoiceId, updatedData) => {
  try {
    setLoading(true);
    
    console.log('📝 Updating invoice:', invoiceId, updatedData);
    
    const { data, error } = await supabase
      .from('invoices')
      .update(updatedData)
      .eq('id', invoiceId)
      .select();
    
    if (error) {
      console.error('❌ Error updating invoice:', error);
      alert('Erreur de mise à jour: ' + error.message);
      return null;
    }
    
    console.log('✅ Invoice updated:', data[0]);
    return data[0];
    
  } catch (error) {
    console.error('❌ Exception:', error);
    alert('Erreur: ' + error.message);
    return null;
  } finally {
    setLoading(false);
  }
};
const generateInvoicePDF = async (client, invoiceNumber) => {
  console.log('Generating invoice for:', client);
  
  const rentalDays = Math.ceil((new Date(client.end_date) - new Date(client.start_date)) / (1000 * 60 * 60 * 24));
  const car = cars.find(c => c.name === client.car_name);
  const pricePerDay = car ? car.price : (client.total_amount / rentalDays);
  
  // Calculate TVA (20% in Morocco) - INCLUDED in total
  const totalWithTVA = client.total_amount || (pricePerDay * rentalDays);
  const subtotal = totalWithTVA / 1.20;
  const tvaAmount = totalWithTVA - subtotal;
  
  const invoiceHTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <style>
      @page { size: A4; margin: 15mm; }
      * { box-sizing: border-box; }
      body { 
        font-family: Arial, sans-serif; 
        font-size: 11pt; 
        color: #000; 
        margin: 0; 
        padding: 20px;
        position: relative;
        min-height: 100vh;
      }
      .header { 
        text-align: center; 
        margin-bottom: 30px; 
        border-bottom: 3px solid #1e3a8a; 
        padding-bottom: 15px; 
      }
      .header h1 { 
        margin: 0; 
        color: #1e3a8a; 
        font-size: 24pt; 
        text-transform: uppercase; 
      }
      .header p { 
        margin: 3px 0; 
        font-size: 10pt; 
        color: #666; 
      }
      .invoice-number { 
        background: #1e3a8a; 
        color: white; 
        padding: 10px; 
        text-align: center; 
        font-size: 14pt; 
        font-weight: bold; 
        border-radius: 5px; 
        margin: 20px 0; 
      }
      .invoice-info { 
        display: flex; 
        justify-content: space-between; 
        margin: 20px 0; 
      }
      .invoice-info > div { 
        width: 48%; 
      }
      .invoice-box { 
        border: 1px solid #ddd; 
        padding: 15px; 
        border-radius: 5px; 
        background: #f9f9f9; 
      }
      .invoice-box h3 { 
        margin: 0 0 10px 0; 
        color: #1e3a8a; 
        font-size: 12pt; 
      }
      .invoice-box p { 
        margin: 5px 0; 
        font-size: 10pt; 
      }
      table { 
        width: 100%; 
        border-collapse: collapse; 
        margin: 20px 0; 
      }
      th { 
        background: #1e3a8a; 
        color: white; 
        padding: 12px; 
        text-align: left; 
        font-size: 10pt; 
      }
      td { 
        padding: 10px; 
        border-bottom: 1px solid #ddd; 
        font-size: 10pt; 
      }
      .text-right { 
        text-align: right; 
      }
      .totals-wrapper {
        display: flex;
        justify-content: flex-end;
        margin-top: 20px;
        margin-bottom: 100px;
      }
      .total-section { 
        width: 50%;
        border: 2px solid #1e3a8a;
        background: #f9f9f9;
      }
      .total-row { 
        display: flex; 
        justify-content: space-between; 
        padding: 10px 15px; 
        font-size: 11pt;
        border-bottom: 1px solid #ddd;
      }
      .total-row.subtotal {
        font-weight: bold;
        background: #e5e7eb;
      }
      .total-row.tva {
        font-weight: bold;
        color: #d97706;
      }
      .total-row.final { 
        background: #1e3a8a; 
        color: white; 
        font-weight: bold; 
        font-size: 14pt;
        border: none;
      }
      .footer { 
        position: fixed; 
        bottom: 0; 
        left: 0; 
        right: 0; 
        padding: 15px 20px; 
        border-top: 2px solid #1e3a8a; 
        text-align: center; 
        font-size: 9pt; 
        color: #666; 
        background: white;
      }
      .footer p { 
        margin: 3px 0; 
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>🚗 WEMBLEY CAR</h1>
      <p style="font-size: 12pt; font-weight: bold;">Agence de Location de Voitures</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
    </div>
    
    <div class="invoice-number">
      FACTURE N° ${invoiceNumber}
    </div>
    
    <div class="invoice-info">
      <div class="invoice-box">
        <h3>📋 Informations Client</h3>
        <p><strong>Nom:</strong> ${client.client_name}</p>
        <p><strong>Téléphone:</strong> ${client.phone || 'N/A'}</p>
        ${client.ice ? `<p><strong>ICE:</strong> ${client.ice}</p>` : ''}
        <p><strong>Date:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
      </div>
      
      <div class="invoice-box">
        <h3>🚗 Détails de Location</h3>
        <p><strong>Véhicule:</strong> ${client.car_name}</p>
        <p><strong>Immatriculation:</strong> ${car ? car.plate_number : 'N/A'}</p>
        <p><strong>Période:</strong> ${new Date(client.start_date).toLocaleDateString('fr-FR')} au ${new Date(client.end_date).toLocaleDateString('fr-FR')}</p>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="text-right">Nombre de Jours</th>
          <th class="text-right">Prix/Jour (DHS)</th>
          <th class="text-right">Montant HT (DHS)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Location ${client.car_name}</td>
          <td class="text-right">${rentalDays}</td>
          <td class="text-right">${pricePerDay.toFixed(2)}</td>
          <td class="text-right">${subtotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    
    <div class="totals-wrapper">
      <div class="total-section">
        <div class="total-row subtotal">
          <span>Sous-total HT:</span>
          <span>${subtotal.toFixed(2)} DHS</span>
        </div>
        <div class="total-row tva">
          <span>TVA (20%):</span>
          <span>${tvaAmount.toFixed(2)} DHS</span>
        </div>
        <div class="total-row final">
          <span>TOTAL TTC:</span>
          <span>${totalWithTVA.toFixed(2)} DHS</span>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>WEMBLEY CAR - Agence de Location de Voitures</strong></p>
      <p>IF: 14427993 | TP: 50409706 | RC: 59609 | ICE: 000007101000042</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
      <p style="margin-top: 15px; font-style: italic;">Merci pour votre confiance!</p>
    </div>
  </body>
  </html>
`;
  const reprintInvoiceFromData = (invoice) => {
  console.log('Reprinting invoice from saved data:', invoice);
  
  // Use invoice data directly (already has all the info)
  const invoiceHTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <style>
      @page { size: A4; margin: 15mm; }
      * { box-sizing: border-box; }
      body { 
        font-family: Arial, sans-serif; 
        font-size: 11pt; 
        color: #000; 
        margin: 0; 
        padding: 20px;
        position: relative;
        min-height: 100vh;
      }
      .header { 
        text-align: center; 
        margin-bottom: 30px; 
        border-bottom: 3px solid #1e3a8a; 
        padding-bottom: 15px; 
      }
      .header h1 { 
        margin: 0; 
        color: #1e3a8a; 
        font-size: 24pt; 
        text-transform: uppercase; 
      }
      .header p { 
        margin: 3px 0; 
        font-size: 10pt; 
        color: #666; 
      }
      .invoice-number { 
        background: #1e3a8a; 
        color: white; 
        padding: 10px; 
        text-align: center; 
        font-size: 14pt; 
        font-weight: bold; 
        border-radius: 5px; 
        margin: 20px 0; 
      }
      .invoice-info { 
        display: flex; 
        justify-content: space-between; 
        margin: 20px 0; 
      }
      .invoice-info > div { 
        width: 48%; 
      }
      .invoice-box { 
        border: 1px solid #ddd; 
        padding: 15px; 
        border-radius: 5px; 
        background: #f9f9f9; 
      }
      .invoice-box h3 { 
        margin: 0 0 10px 0; 
        color: #1e3a8a; 
        font-size: 12pt; 
      }
      .invoice-box p { 
        margin: 5px 0; 
        font-size: 10pt; 
      }
      table { 
        width: 100%; 
        border-collapse: collapse; 
        margin: 20px 0; 
      }
      th { 
        background: #1e3a8a; 
        color: white; 
        padding: 12px; 
        text-align: left; 
        font-size: 10pt; 
      }
      td { 
        padding: 10px; 
        border-bottom: 1px solid #ddd; 
        font-size: 10pt; 
      }
      .text-right { 
        text-align: right; 
      }
      .totals-wrapper {
        display: flex;
        justify-content: flex-end;
        margin-top: 20px;
        margin-bottom: 100px;
      }
      .total-section { 
        width: 50%;
        border: 2px solid #1e3a8a;
        background: #f9f9f9;
      }
      .total-row { 
        display: flex; 
        justify-content: space-between; 
        padding: 10px 15px; 
        font-size: 11pt;
        border-bottom: 1px solid #ddd;
      }
      .total-row.subtotal {
        font-weight: bold;
        background: #e5e7eb;
      }
      .total-row.tva {
        font-weight: bold;
        color: #d97706;
      }
      .total-row.final { 
        background: #1e3a8a; 
        color: white; 
        font-weight: bold; 
        font-size: 14pt;
        border: none;
      }
      .footer { 
        position: fixed; 
        bottom: 0; 
        left: 0; 
        right: 0; 
        padding: 15px 20px; 
        border-top: 2px solid #1e3a8a; 
        text-align: center; 
        font-size: 9pt; 
        color: #666; 
        background: white;
      }
      .footer p { 
        margin: 3px 0; 
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>🚗 WEMBLEY CAR</h1>
      <p style="font-size: 12pt; font-weight: bold;">Agence de Location de Voitures</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
    </div>
    
    <div class="invoice-number">
      FACTURE N° ${invoice.invoice_number}
    </div>
    
    <div class="invoice-info">
      <div class="invoice-box">
        <h3>📋 Informations Client</h3>
        <p><strong>Nom:</strong> ${invoice.client_name}</p>
        <p><strong>Téléphone:</strong> ${invoice.client_phone || 'N/A'}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
      </div>
      
      <div class="invoice-box">
        <h3>🚗 Détails de Location</h3>
        <p><strong>Véhicule:</strong> ${invoice.car_name}</p>
        <p><strong>Immatriculation:</strong> ${invoice.plate_number || 'N/A'}</p>
        <p><strong>Période:</strong> ${new Date(invoice.start_date).toLocaleDateString('fr-FR')} au ${new Date(invoice.end_date).toLocaleDateString('fr-FR')}</p>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="text-right">Nombre de Jours</th>
          <th class="text-right">Prix/Jour (DHS)</th>
          <th class="text-right">Montant HT (DHS)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Location ${invoice.car_name}</td>
          <td class="text-right">${invoice.rental_days}</td>
          <td class="text-right">${invoice.price_per_day.toFixed(2)}</td>
          <td class="text-right">${invoice.subtotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    
    <div class="totals-wrapper">
      <div class="total-section">
        <div class="total-row subtotal">
          <span>Sous-total HT:</span>
          <span>${invoice.subtotal.toFixed(2)} DHS</span>
        </div>
        <div class="total-row tva">
          <span>TVA (20%):</span>
          <span>${invoice.tva_amount.toFixed(2)} DHS</span>
        </div>
        <div class="total-row final">
          <span>TOTAL TTC:</span>
          <span>${invoice.total_amount.toFixed(2)} DHS</span>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>WEMBLEY CAR - Agence de Location de Voitures</strong></p>
      <p>IF: 14427993 | TP: 50409706 | RC: 59609 | ICE: 000007101000042</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
      <p style="margin-top: 15px; font-style: italic;">Merci pour votre confiance!</p>
    </div>
  </body>
  </html>
  `;
  
  // Open print dialog
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
    }, 250);
  } else {
    alert('❌ Impossible d\'ouvrir la fenêtre d\'impression');
  }
};
  // Prepare invoice data
  const invoiceData = {
    invoice_number: invoiceNumber,
    client_id: client.id,
    client_name: client.client_name,
    client_phone: client.phone,
    car_name: client.car_name,
    plate_number: car ? car.plate_number : null,
    start_date: client.start_date,
    end_date: client.end_date,
    rental_days: rentalDays,
    price_per_day: pricePerDay,
    subtotal: subtotal,
    tva_amount: tvaAmount,
    total_amount: totalWithTVA
  };
  // Check if this invoice number already exists
const { data: existingInvoice, error: checkError } = await supabase
  .from('invoices')
  .select('id')
  .eq('invoice_number', invoiceNumber)
  .maybeSingle();

if (existingInvoice) {
  alert(`⚠️ Le numéro de facture ${invoiceNumber} existe déjà!\n\nGénération d'un nouveau numéro...`);
  // Generate a new unique number
  invoiceNumber = await generateInvoiceNumber();
  console.log('New invoice number generated:', invoiceNumber);
}
  // Ask user confirmation BEFORE printing
const confirmSave = window.confirm(
  '📋 Voulez-vous enregistrer cette facture?\n\n' +
  `Facture N°: ${invoiceNumber}\n` +
  `Client: ${client.client_name}\n` +
  `Montant: ${totalWithTVA.toFixed(2)} DHS\n\n` +
  'Cliquez OK pour enregistrer et imprimer\n' +
  'Cliquez Annuler pour imprimer sans enregistrer'
);

if (confirmSave) {
  // User clicked OK - Save to database first
  console.log('💾 Saving invoice to database...');
  
  try {
    const savedInvoice = await saveInvoice(invoiceData);
    
    if (savedInvoice) {
      console.log('✅ Invoice saved successfully!');
      await loadInvoices();
      
      // Then open print dialog
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(invoiceHTML);
        printWindow.document.close();
        printWindow.focus();
        
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
      
      alert('✅ Facture enregistrée avec succès!');
    } else {
      alert('❌ Erreur d\'enregistrement de la facture');
    }
  } catch (error) {
    console.error('❌ Error saving invoice:', error);
    alert('❌ Erreur: ' + error.message);
  }
} else {
  // User clicked Cancel - Just print without saving
  console.log('ℹ️ Printing without saving...');
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
}
};
const reprintInvoiceFromData = (invoice) => {
  console.log('🖨️ Reprinting invoice from saved data:', invoice);
  
  const invoiceHTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <style>
      @page { size: A4; margin: 15mm; }
      * { box-sizing: border-box; }
      body { 
        font-family: Arial, sans-serif; 
        font-size: 11pt; 
        color: #000; 
        margin: 0; 
        padding: 20px;
        position: relative;
        min-height: 100vh;
      }
      .header { 
        text-align: center; 
        margin-bottom: 30px; 
        border-bottom: 3px solid #1e3a8a; 
        padding-bottom: 15px; 
      }
      .header h1 { 
        margin: 0; 
        color: #1e3a8a; 
        font-size: 24pt; 
        text-transform: uppercase; 
      }
      .header p { 
        margin: 3px 0; 
        font-size: 10pt; 
        color: #666; 
      }
      .invoice-number { 
        background: #1e3a8a; 
        color: white; 
        padding: 10px; 
        text-align: center; 
        font-size: 14pt; 
        font-weight: bold; 
        border-radius: 5px; 
        margin: 20px 0; 
      }
      .invoice-info { 
        display: flex; 
        justify-content: space-between; 
        margin: 20px 0; 
      }
      .invoice-info > div { 
        width: 48%; 
      }
      .invoice-box { 
        border: 1px solid #ddd; 
        padding: 15px; 
        border-radius: 5px; 
        background: #f9f9f9; 
      }
      .invoice-box h3 { 
        margin: 0 0 10px 0; 
        color: #1e3a8a; 
        font-size: 12pt; 
      }
      .invoice-box p { 
        margin: 5px 0; 
        font-size: 10pt; 
      }
      table { 
        width: 100%; 
        border-collapse: collapse; 
        margin: 20px 0; 
      }
      th { 
        background: #1e3a8a; 
        color: white; 
        padding: 12px; 
        text-align: left; 
        font-size: 10pt; 
      }
      td { 
        padding: 10px; 
        border-bottom: 1px solid #ddd; 
        font-size: 10pt; 
      }
      .text-right { 
        text-align: right; 
      }
      .totals-wrapper {
        display: flex;
        justify-content: flex-end;
        margin-top: 20px;
        margin-bottom: 100px;
      }
      .total-section { 
        width: 50%;
        border: 2px solid #1e3a8a;
        background: #f9f9f9;
      }
      .total-row { 
        display: flex; 
        justify-content: space-between; 
        padding: 10px 15px; 
        font-size: 11pt;
        border-bottom: 1px solid #ddd;
      }
      .total-row.subtotal {
        font-weight: bold;
        background: #e5e7eb;
      }
      .total-row.tva {
        font-weight: bold;
        color: #d97706;
      }
      .total-row.final { 
        background: #1e3a8a; 
        color: white; 
        font-weight: bold; 
        font-size: 14pt;
        border: none;
      }
      .footer { 
        position: fixed; 
        bottom: 0; 
        left: 0; 
        right: 0; 
        padding: 15px 20px; 
        border-top: 2px solid #1e3a8a; 
        text-align: center; 
        font-size: 9pt; 
        color: #666; 
        background: white;
      }
      .footer p { 
        margin: 3px 0; 
      }
    </style>
  </head>
  <body>
    <div class="header">
      <h1>🚗 WEMBLEY CAR</h1>
      <p style="font-size: 12pt; font-weight: bold;">Agence de Location de Voitures</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
    </div>
    
    <div class="invoice-number">
      FACTURE N° ${invoice.invoice_number}
    </div>
    
    <div class="invoice-info">
      <div class="invoice-box">
        <h3>📋 Informations Client</h3>
        <p><strong>Nom:</strong> ${invoice.client_name}</p>
        <p><strong>Téléphone:</strong> ${invoice.client_phone || 'N/A'}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
      </div>
      
      <div class="invoice-box">
        <h3>🚗 Détails de Location</h3>
        <p><strong>Véhicule:</strong> ${invoice.car_name}</p>
        <p><strong>Immatriculation:</strong> ${invoice.plate_number || 'N/A'}</p>
        <p><strong>Période:</strong> ${new Date(invoice.start_date).toLocaleDateString('fr-FR')} au ${new Date(invoice.end_date).toLocaleDateString('fr-FR')}</p>
      </div>
    </div>
    
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th class="text-right">Nombre de Jours</th>
          <th class="text-right">Prix/Jour (DHS)</th>
          <th class="text-right">Montant HT (DHS)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Location ${invoice.car_name}</td>
          <td class="text-right">${invoice.rental_days}</td>
          <td class="text-right">${invoice.price_per_day.toFixed(2)}</td>
          <td class="text-right">${invoice.subtotal.toFixed(2)}</td>
        </tr>
      </tbody>
    </table>
    
    <div class="totals-wrapper">
      <div class="total-section">
        <div class="total-row subtotal">
          <span>Sous-total HT:</span>
          <span>${invoice.subtotal.toFixed(2)} DHS</span>
        </div>
        <div class="total-row tva">
          <span>TVA (20%):</span>
          <span>${invoice.tva_amount.toFixed(2)} DHS</span>
        </div>
        <div class="total-row final">
          <span>TOTAL TTC:</span>
          <span>${invoice.total_amount.toFixed(2)} DHS</span>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>WEMBLEY CAR - Agence de Location de Voitures</strong></p>
      <p>IF: 14427993 | TP: 50409706 | RC: 59609 | ICE: 000007101000042</p>
      <p>Avenue Tarik Ibn Ziad N°24, Drissia Tanger</p>
      <p style="margin-top: 15px; font-style: italic;">Merci pour votre confiance!</p>
    </div>
  </body>
  </html>
  `;
  
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
    }, 250);
  } else {
    alert('❌ Impossible d\'ouvrir la fenêtre d\'impression');
  }
};
// Oil Change helper functions
const getOverdueOilChanges = () => {
  const today = new Date();
  const fiveMonthsAgo = new Date();
  fiveMonthsAgo.setMonth(today.getMonth() - 5);
  
  return oilChanges.filter(oilChange => {
    const serviceDate = new Date(oilChange.date);
    return serviceDate <= fiveMonthsAgo;
  });
};

const getUpcomingOilChanges = () => {
  return oilChanges.filter(oilChange => {
    const kmSinceService = (oilChange.next_service_km || (oilChange.current_km + 10000)) - oilChange.current_km;
    return kmSinceService <= 2000; // Alert when within 2000 km of service
  });
};

const getOilChangeStatus = (oilChange) => {
  const today = new Date();
  const serviceDate = new Date(oilChange.date);
  const fiveMonthsAgo = new Date();
  fiveMonthsAgo.setMonth(today.getMonth() - 5);
  
  const kmSinceService = (oilChange.next_service_km || (oilChange.current_km + 10000)) - oilChange.current_km;
  
  if (serviceDate <= fiveMonthsAgo || kmSinceService <= 0) {
    return { status: 'OVERDUE', color: '#dc2626', bgColor: '#fee2e2' };
  } else if (kmSinceService <= 2000) {
    return { status: 'DUE SOON', color: '#d97706', bgColor: '#fef3c7' };
  } else {
    return { status: 'OK', color: '#059669', bgColor: '#dcfce7' };
  }
};
// Document helper functions
const getExpiringDocuments = () => {
  const oneWeekFromNow = new Date();
  oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
  
  return documents.filter(doc => {
    const endDate = new Date(doc.end_date);
    const today = new Date();
    return endDate <= oneWeekFromNow && endDate >= today;
  });
};

const getExpiredDocuments = () => {
  const today = new Date();
  return documents.filter(doc => {
    const endDate = new Date(doc.end_date);
    return endDate < today;
  });
};
// Alert helper functions - ADD THESE BEFORE getDocumentStatus
const getArrivingTomorrow = () => {
  // Get date from system - force to use local timezone
  const now = new Date();
  const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
  const todayStr = localDate.toISOString().split('T')[0];
  
  // Calculate tomorrow
  const tomorrowDate = new Date(localDate);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().split('T')[0];
  
  console.log('TOMORROW STRING:', tomorrowStr);
  console.log('CLIENTS END DATES:', clients.map(c => ({ name: c.client_name, end: c.end_date })));
  
  return clients.filter(client => {
    if (dismissedAlerts[client.id]) return false;
    console.log('Comparing TOMORROW:', client.end_date, '===', tomorrowStr, '?', client.end_date === tomorrowStr);
    return client.end_date === tomorrowStr;
  });
};

const getArrivingToday = () => {
  // Get date from system - force to use local timezone
  const now = new Date();
  const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
  const todayStr = localDate.toISOString().split('T')[0];
  
  console.log('TODAY STRING:', todayStr);
  console.log('CLIENTS END DATES:', clients.map(c => ({ name: c.client_name, end: c.end_date })));
  
  return clients.filter(client => {
    if (dismissedAlerts[client.id]) return false;
    console.log('Comparing TODAY:', client.end_date, '===', todayStr, '?', client.end_date === todayStr);
    return client.end_date === todayStr;
  });
};
const toggleAlertDismiss = async (clientId) => {
  const currentValue = dismissedAlerts[clientId] || false;
  const newValue = !currentValue;
  
  // Update in state immediately
  setDismissedAlerts(prev => ({
    ...prev,
    [clientId]: newValue
  }));
  
  if (newValue) {
    // Mark as dismissed in database
    const { error } = await supabase
      .from('dismissed_alerts')
      .upsert({
        client_id: clientId,
        dismissed: true,
        dismissed_at: new Date().toISOString()
      }, {
        onConflict: 'client_id'
      });
    
    if (error) {
      console.error('Error saving dismissed alert:', error);
      // Revert state on error
      setDismissedAlerts(prev => ({
        ...prev,
        [clientId]: currentValue
      }));
    }
  } else {
    // Remove from database (un-dismiss)
    const { error } = await supabase
      .from('dismissed_alerts')
      .delete()
      .eq('client_id', clientId);
    
    if (error) {
      console.error('Error removing dismissed alert:', error);
      // Revert state on error
      setDismissedAlerts(prev => ({
        ...prev,
        [clientId]: currentValue
      }));
    }
  }
};
const getDocumentStatus = (endDate) => {
  const today = new Date();
  const end = new Date(endDate);
  const oneWeekFromNow = new Date();
  oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
  
  if (end < today) {
    return { status: 'EXPIRED', color: '#dc2626', bgColor: '#fee2e2' };
  } else if (end <= oneWeekFromNow) {
    return { status: 'EXPIRING SOON', color: '#d97706', bgColor: '#fef3c7' };
  } else {
    return { status: 'VALID', color: '#059669', bgColor: '#dcfce7' };
  }
};

const downloadDocument = (document) => {
  console.log('Full document object:', document);
  console.log('file_url:', document.file_url);
  console.log('file_name:', document.file_name);
  if (document.file_url) {
    const link = window.document.createElement('a');
    link.href = document.file_url;
    link.download = document.file_name || 'document';
    link.target = '_blank';
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  } else {
    alert('No file available for download');
  }
};
// Document form handlers
const handleDocumentSubmit = async () => {
  if (!documentFormData.carId || !documentFormData.documentType || !documentFormData.startDate || !documentFormData.endDate) {
    alert('Please fill in all required fields');
    return;
  }

  if (editingDocument) {
    const success = await updateDocument(documentFormData);
    if (success) {
      alert('Document updated successfully!');
      await loadDocuments();
      setEditingDocument(null);
    }
  } else {
    const success = await saveDocument(documentFormData);
    if (success) {
      alert('Document added successfully!');
      await loadDocuments();
    }
  }
  
  setShowDocumentForm(false);
  setDocumentFormData({
    carId: '', carName: '', documentType: '', startDate: '', endDate: '', file: null, fileName: ''
  });
};

const handleEditDocument = (document) => {
  setDocumentFormData({
    carId: document.car_id,
    carName: document.car_name,
    documentType: document.document_type,
    startDate: document.start_date,
    endDate: document.end_date,
    file: null,
    fileName: document.file_name || ''
  });
  setEditingDocument(document);
  setShowDocumentForm(true);
};

const handleDeleteDocument = async (document) => {
  if (window.confirm(`Are you sure you want to delete this ${document.document_type} document for ${document.car_name}?`)) {
    const success = await deleteDocument(document.id);
    if (success) {
      alert('Document deleted successfully!');
      await loadDocuments();
    }
  }
};
// Booking database operations
  const loadBookings = async () => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error loading bookings:', error);
      return false;
    }
    
    const bookingsByCarId = {};
    if (data) {
      data.forEach(booking => {
        if (!bookingsByCarId[booking.car_id]) {
          bookingsByCarId[booking.car_id] = [];
        }
        bookingsByCarId[booking.car_id].push({
          id: booking.id,
          carId: booking.car_id,
          start: booking.start_date,
          end: booking.end_date,
          customer: {
            name: booking.customer_name || '',
            email: booking.customer_email || '',
            phone: booking.customer_phone || '',
            arrivalTime: booking.arrival_time || '',
            departureTime: booking.departure_time || '',
            remarks: booking.remarks || ''
          },
          total: booking.total_amount,
          carName: booking.car_name,
          carType: booking.car_type
        });
      });
    }
    
    setBookings(bookingsByCarId);
    setDataLoaded(prev => ({...prev, bookings: true}));
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};
  const saveBooking = async (booking) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .insert([{
          car_id: booking.carId,
          car_name: booking.carName,
          car_type: booking.carType,
          start_date: booking.start,
          end_date: booking.end,
          customer_name: booking.customer.name,
          customer_email: booking.customer.email || null,
          customer_phone: booking.customer.phone || null,
          arrival_time: booking.customer.arrivalTime || null,
          departure_time: booking.customer.departureTime || null,
          remarks: booking.customer.remarks || null,
          total_amount: booking.total
        }])
        .select();
      
      if (error) {
        console.error('Error saving booking:', error);
        alert('Error saving booking to database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateBooking = async (booking) => {
  try {
    setLoading(true);
    const { error } = await supabase
      .from('bookings')
      .update({
        car_id: booking.carId,              // ADD THIS LINE
        car_name: booking.carName,          // ADD THIS LINE
        car_type: booking.carType,          // ADD THIS LINE (if you use car types)
        start_date: booking.start,
        end_date: booking.end,
        customer_name: booking.customer.name,
        customer_email: booking.customer.email || null,
        customer_phone: booking.customer.phone || null,
        arrival_time: booking.customer.arrivalTime || null,
        departure_time: booking.customer.departureTime || null,
        remarks: booking.customer.remarks || null,
        total_amount: booking.total
      })
      .eq('id', booking.id);
    
    if (error) {
      console.error('Error updating booking:', error);
      alert('Error updating booking in database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};

  const deleteBookingFromDB = async (bookingId) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId);
      
      if (error) {
        console.error('Error deleting booking:', error);
        alert('Error deleting booking from database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };

// Car database operations
 const loadCars = async () => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) {
      console.error('Error loading cars:', error);
      return false;
    }
    
    setCars(data || []);
    setDataLoaded(prev => ({...prev, cars: true}));
    return true;
  } catch (error) {
    console.error('Error:', error);
    return false;
  }
};

  const saveCar = async (carData) => {
  try {
    setLoading(true);
    
    // Upload photos first
    let photoUrls = [];
    if (photoFiles.length > 0) {
      photoUrls = await uploadCarPhotos(carData.name, photoFiles);
    }
    
    const { data, error } = await supabase
      .from('cars')
      .insert([{
        name: carData.name,
        plate_number: carData.plate_number,
        price: carData.price,
        seats: carData.seats,
        fuel: carData.fuel,
        photos: photoUrls
      }])
      .select();
    
    if (error) {
      console.error('Error saving car:', error);
      alert('Error saving car to database');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database');
    return false;
  } finally {
    setLoading(false);
  }
};
  const updateCar = async (carData, carId) => {
  try {
    setLoading(true);
    
    let updateData = {
      name: carData.name,
      plate_number: carData.plate_number,
      price: carData.price,
      seats: carData.seats,
      fuel: carData.fuel
    };
    
    // If new photos are uploaded
    if (photoFiles.length > 0) {
      console.log('Uploading photos...', photoFiles);
      
      // Delete old photos if they exist
      if (editingCar.photos && editingCar.photos.length > 0) {
        await deleteCarPhotos(editingCar.photos);
      }
      
      // Upload new photos
      const photoUrls = await uploadCarPhotos(carData.name, photoFiles);
      console.log('Uploaded photo URLs:', photoUrls);
      updateData.photos = photoUrls;
    }
    
    console.log('Update data:', updateData);
    
    const { error } = await supabase
      .from('cars')
      .update(updateData)
      .eq('id', carId);
    
    if (error) {
      console.error('Error updating car:', error);
      alert('Error updating car in database: ' + error.message);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    alert('Error connecting to database: ' + error.message);
    return false;
  } finally {
    setLoading(false);
  }
};

  const deleteCar = async (carId) => {
    try {
      setLoading(true);
      const { error } = await supabase
        .from('cars')
        .delete()
        .eq('id', carId);
      
      if (error) {
        console.error('Error deleting car:', error);
        alert('Error deleting car from database');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to database');
      return false;
    } finally {
      setLoading(false);
    }
  };
// Photo upload functions
const uploadCarPhotos = async (carName, files) => {
  const uploadedUrls = [];
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileExt = file.name.split('.').pop();
    const cleanCarName = carName.replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `${cleanCarName}_photo_${Date.now()}_${i}.${fileExt}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('car-photos')
      .upload(fileName, file);
    
    if (uploadError) {
      console.error('Error uploading photo:', uploadError);
      continue;
    }
    
    const { data: urlData } = supabase.storage
      .from('car-photos')
      .getPublicUrl(fileName);
    
    uploadedUrls.push(urlData.publicUrl);
  }
  
  return uploadedUrls;
};

const deleteCarPhotos = async (photoUrls) => {
  if (!photoUrls || photoUrls.length === 0) return;
  
  const fileNames = photoUrls.map(url => {
    const parts = url.split('/');
    return parts[parts.length - 1];
  });
  
  await supabase.storage
    .from('car-photos')
    .remove(fileNames);
};

const handlePhotoSelect = (e) => {
  const files = Array.from(e.target.files);
  
  if (files.length > 4) {
    alert('Maximum 4 photos allowed');
    return;
  }
  
  setPhotoFiles(files);
  
  // Create preview URLs
  const previews = files.map(file => URL.createObjectURL(file));
  setPhotoPreviewUrls(previews);
};

const removePhoto = (index) => {
  const newFiles = photoFiles.filter((_, i) => i !== index);
  const newPreviews = photoPreviewUrls.filter((_, i) => i !== index);
  
  setPhotoFiles(newFiles);
  setPhotoPreviewUrls(newPreviews);
};

const shareCarOnWhatsApp = (car) => {
  if (!car.photos || car.photos.length === 0) {
    alert('No photos available to share');
    return;
  }
  
  let message = `📸 *${car.name}* Photos:%0A%0A`;
  
  car.photos.forEach((photo, index) => {
    message += `Photo ${index + 1}: ${photo}%0A%0A`;
  });
  
  message += `✨ _Contact WEMBLEY CAR to book!_`;
  
  const whatsappUrl = `https://wa.me/?text=${message}`;
  window.open(whatsappUrl, '_blank');
};
const downloadCarPhotos = async (car) => {
  if (!car.photos || car.photos.length === 0) {
    alert('No photos available to download');
    return;
  }
  
  try {
    setLoading(true);
    
    // If only one photo, download directly
    if (car.photos.length === 1) {
      const link = document.createElement('a');
      link.href = car.photos[0];
      link.download = `${car.name}_photo.jpg`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      alert('Photo downloaded successfully!');
      return;
    }
    
    // For multiple photos, download each one
    for (let i = 0; i < car.photos.length; i++) {
      const link = document.createElement('a');
      link.href = car.photos[i];
      link.download = `${car.name}_photo_${i + 1}.jpg`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Small delay between downloads to avoid browser blocking
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    alert(`${car.photos.length} photos downloaded successfully!`);
    
  } catch (error) {
    console.error('Download error:', error);
    alert('Error downloading photos');
  } finally {
    setLoading(false);
  }
};
// Utility functions
  // Enhanced data loading function
const ensureAllDataLoaded = async () => {
  const loadingPromises = [];
  
  if (!dataLoaded.cars) {
    loadingPromises.push(loadCars());
  }
  if (!dataLoaded.bookings) {
    loadingPromises.push(loadBookings());
  }
  if (!dataLoaded.clients) {
    loadingPromises.push(loadClients());
  }
  if (!dataLoaded.charges) {
    loadingPromises.push(loadCharges());
  }
  if (!dataLoaded.documents) {
    loadingPromises.push(loadDocuments());
  }
  
  if (loadingPromises.length > 0) {
    setLoading(true);
    try {
      await Promise.all(loadingPromises);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }
};

// Utility functions
const handleLogin = async (password) => {
  if (password === 'wembley123') {
    setLoading(true);
    
    // Load ALL data before showing anything
    await loadCars();
    await loadBookings();
    await loadClients();
    await loadCharges();
    await loadDocuments();
    await loadOilChanges();
    
    // Only after ALL data is loaded, show the page
    setIsLoggedIn(true);
    setLoading(false);
  } else {
    alert('Wrong password');
  }
};
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString();
  };

  const formatDateTime = (dateStr, timeStr) => {
    const date = formatDate(dateStr);
    return timeStr ? `${date} ${timeStr}` : date;
  };

  const calculateTotal = () => {
    if (!selectedDates.start || !selectedDates.end || !selectedCar) return 0;
    const start = new Date(selectedDates.start);
    const end = new Date(selectedDates.end);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const rentalDays = days === 0 ? 1 : days;
    return rentalDays * selectedCar.price;
  };

  const calculateSuggestedTotal = () => {
    if (!clientFormData.startDate || !clientFormData.endDate || !clientFormData.carName) return 0;
    
    const car = cars.find(c => c.name === clientFormData.carName);
    if (!car) return 0;
    
    const start = new Date(clientFormData.startDate);
    const end = new Date(clientFormData.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const rentalDays = days === 0 ? 1 : days;
    return rentalDays * car.price;
  };

  const checkDateConflict = (startDate, endDate, carId, excludeBookingId = null) => {
  // Get the car name from carId
  const car = cars.find(c => c.id === carId);
  if (!car) return false;
  
  // Check conflicts in bookings/reservations
  const bookingConflict = bookings[carId] && bookings[carId].some(booking => {
    if (excludeBookingId && booking.id === excludeBookingId) return false;
    return (startDate <= booking.end && endDate >= booking.start);
  });
  
  // Check conflicts in client management
  const clientConflict = clients.some(client => {
    if (client.car_name === car.name) {
      return (startDate <= client.end_date && endDate >= client.start_date);
    }
    return false;
  });
  
  return bookingConflict || clientConflict;
};
  const isCarAvailable = (carId, startDate, endDate) => {
    if (!startDate || !endDate) return true;
    return !checkDateConflict(startDate, endDate, carId);
  };

  const getFilteredCars = () => {
  if (!showAvailableOnly || !filterDates.start || !filterDates.end) {
    return cars;
  }
  
  return cars.filter(car => {
    // Check both bookings and client conflicts
    const hasBookingConflict = bookings[car.id] && bookings[car.id].some(booking => {
      return (filterDates.start <= booking.end && filterDates.end >= booking.start);
    });
    
    const hasClientConflict = clients.some(client => {
      if (client.car_name === car.name) {
        return (filterDates.start <= client.end_date && filterDates.end >= client.start_date);
      }
      return false;
    });
    
    return !hasBookingConflict && !hasClientConflict;
  });
};
const getAllReservations = () => {
  const allReservations = [];
  const currentDate = new Date();
  
  // Only get actual bookings/reservations (not client records)
  Object.entries(bookings).forEach(([carId, carBookings]) => {
    carBookings.forEach(booking => {
      const startDate = new Date(booking.start);
      const daysUntilStart = Math.ceil((startDate - currentDate) / (1000 * 60 * 60 * 24));
      
      allReservations.push({
        ...booking,
        daysUntilStart,
        isUpcoming: daysUntilStart >= 0 && daysUntilStart <= 2
      });
    });
  });
  
  // Sort by start date (nearest/upcoming first, then past reservations)
  return allReservations.sort((a, b) => {
    const dateA = new Date(a.start);
    const dateB = new Date(b.start);
    const now = new Date();
    
    // Separate upcoming and past reservations
    const aIsUpcoming = dateA >= now;
    const bIsUpcoming = dateB >= now;
    
    // Both upcoming: nearest first
    if (aIsUpcoming && bIsUpcoming) {
      return dateA - dateB;
    }
    
    // Both past: most recent first
    if (!aIsUpcoming && !bIsUpcoming) {
      return dateB - dateA;
    }
    
    // One upcoming, one past: upcoming comes first
    return aIsUpcoming ? -1 : 1;
  });
};
const getUpcomingReservations = () => {
  return getAllReservations().filter(reservation => reservation.isUpcoming);
};
const getCarFreePeriods = () => {
  const today = new Date();
  const nextYear = new Date();
  nextYear.setFullYear(today.getFullYear() + 1);
  nextYear.setDate(today.getDate()); // Same day next year
  
  const freePeriods = {};

  cars.forEach(car => {
    freePeriods[car.id] = {
      carName: car.name,
      price: car.price,
      periods: []
    };

    const carBookings = [];
    
    // Get all bookings for this car within the date range
    clients.forEach(client => {
      if (client.car_name === car.name) {
        const clientStart = new Date(client.start_date);
        const clientEnd = new Date(client.end_date);
        
        // Only include bookings that fall within our date range
        if (clientEnd >= today && clientStart <= nextYear) {
          carBookings.push({
            start: client.start_date,
            end: client.end_date,
            source: 'client'
          });
        }
      }
    });
    
    if (bookings[car.id]) {
      bookings[car.id].forEach(booking => {
        const bookingStart = new Date(booking.start);
        const bookingEnd = new Date(booking.end);
        
        // Only include bookings that fall within our date range
        if (bookingEnd >= today && bookingStart <= nextYear) {
          carBookings.push({
            start: booking.start,
            end: booking.end,
            source: 'booking'
          });
        }
      });
    }

    // Sort bookings by start date
    carBookings.sort((a, b) => new Date(a.start) - new Date(b.start));

    let currentDate = new Date(today);
    
    carBookings.forEach(booking => {
      const bookingStart = new Date(booking.start);
      const bookingEnd = new Date(booking.end);
      
      // Adjust booking dates to fit within our range
      const effectiveBookingStart = bookingStart < today ? today : bookingStart;
      const effectiveBookingEnd = bookingEnd > nextYear ? nextYear : bookingEnd;
      
      // Check if there's a gap before this booking
      if (currentDate < effectiveBookingStart) {
        const gapEnd = new Date(effectiveBookingStart);
        gapEnd.setDate(gapEnd.getDate() - 1);
        
        if (currentDate <= gapEnd) {
          freePeriods[car.id].periods.push({
            start: new Date(currentDate),
            end: gapEnd,
            days: Math.ceil((gapEnd - currentDate) / (1000 * 60 * 60 * 24)) + 1
          });
        }
      }
      
      // Move current date to after this booking
      currentDate = new Date(effectiveBookingEnd);
      currentDate.setDate(currentDate.getDate() + 1);
    });

    // Check if there's availability from the last booking to next year
    if (currentDate <= nextYear) {
      freePeriods[car.id].periods.push({
        start: new Date(currentDate),
        end: nextYear,
        days: Math.ceil((nextYear - currentDate) / (1000 * 60 * 60 * 24)) + 1
      });
    }
  });

  return freePeriods;
};
// Statistics calculation functions with Profit & Loss Analysis
  const getCarStats2025 = () => {
    const year2025Start = new Date('2025-01-01');
    const year2025End = new Date('2025-12-31');
    const currentDate = new Date();
    const carStats = {};

    cars.forEach(car => {
      carStats[car.id] = {
        carName: car.name,
        totalDaysRented: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        profitMargin: 0,
        monthlyData: Array.from({length: 12}, (_, i) => ({
          month: i + 1,
          monthName: new Date(2025, i, 1).toLocaleDateString('en-US', { month: 'long' }),
          days: 0,
          revenue: 0,
          expenses: 0,
          profit: 0
        }))
      };
// Process bookings data - only completed rentals
      if (bookings[car.id]) {
        bookings[car.id].forEach(booking => {
          const bookingStart = new Date(booking.start);
          const bookingEnd = new Date(booking.end);
          
          if (currentDate > bookingEnd && (bookingStart.getFullYear() === 2025 || bookingEnd.getFullYear() === 2025)) {
            const effectiveStart = bookingStart < year2025Start ? year2025Start : bookingStart;
            const effectiveEnd = bookingEnd > year2025End ? year2025End : bookingEnd;
            
            if (effectiveStart <= effectiveEnd) {
              const days = Math.ceil((effectiveEnd - effectiveStart) / (1000 * 60 * 60 * 24)) ;
              const revenue = booking.total || (days * car.price);
              
              carStats[car.id].totalDaysRented += days;
              carStats[car.id].totalRevenue += revenue;
              
              // Add to monthly data
              const startMonth = effectiveStart.getMonth();
              const endMonth = effectiveEnd.getMonth();
              
              if (startMonth === endMonth) {
                carStats[car.id].monthlyData[startMonth].days += days;
                carStats[car.id].monthlyData[startMonth].revenue += revenue;
              } else {
                for (let month = startMonth; month <= endMonth; month++) {
                  const monthStart = new Date(2025, month, 1);
                  const monthEnd = new Date(2025, month + 1, 0);
                  
                  const monthEffectiveStart = effectiveStart > monthStart ? effectiveStart : monthStart;
                  const monthEffectiveEnd = effectiveEnd < monthEnd ? effectiveEnd : monthEnd;
                  
                  if (monthEffectiveStart <= monthEffectiveEnd) {
                    const monthDays = Math.ceil((monthEffectiveEnd - monthEffectiveStart) / (1000 * 60 * 60 * 24));
                    const monthRevenue = monthDays * car.price;
                    
                    carStats[car.id].monthlyData[month].days += monthDays;
                    carStats[car.id].monthlyData[month].revenue += monthRevenue;
                  }
                }
              }
            }
          }
        });
      }

      // Process clients data - only completed rentals
      clients.forEach(client => {
        if (client.car_name === car.name) {
          const clientStart = new Date(client.start_date);
          const clientEnd = new Date(client.end_date);
          
          if (currentDate > clientEnd && (clientStart.getFullYear() === 2025 || clientEnd.getFullYear() === 2025)) {
            const effectiveStart = clientStart < year2025Start ? year2025Start : clientStart;
            const effectiveEnd = clientEnd > year2025End ? year2025End : clientEnd;
            
            if (effectiveStart <= effectiveEnd) {
              const days = Math.ceil((effectiveEnd - effectiveStart) / (1000 * 60 * 60 * 24)) ;
              const revenue = client.total_amount || (days * car.price);
              
              carStats[car.id].totalDaysRented += days;
              carStats[car.id].totalRevenue += revenue;
              
              const startMonth = effectiveStart.getMonth();
              const endMonth = effectiveEnd.getMonth();
              
              if (startMonth === endMonth) {
                carStats[car.id].monthlyData[startMonth].days += days;
                carStats[car.id].monthlyData[startMonth].revenue += revenue;
              } else {
                for (let month = startMonth; month <= endMonth; month++) {
                  const monthStart = new Date(2025, month, 1);
                  const monthEnd = new Date(2025, month + 1, 0);
                  
                  const monthEffectiveStart = effectiveStart > monthStart ? effectiveStart : monthStart;
                  const monthEffectiveEnd = effectiveEnd < monthEnd ? effectiveEnd : monthEnd;
                  
                  if (monthEffectiveStart <= monthEffectiveEnd) {
                    const monthDays = Math.ceil((monthEffectiveEnd - monthEffectiveStart) / (1000 * 60 * 60 * 24)) ;
                    const monthRevenue = monthDays * car.price;
                    
                    carStats[car.id].monthlyData[month].days += monthDays;
                    carStats[car.id].monthlyData[month].revenue += monthRevenue;
                  }
                }
              }
            }
          }
        }
      });
// Process expenses data from charges
      charges.forEach(charge => {
        if (charge.car_id && charge.car_id == car.id) {
          const chargeDate = new Date(charge.date);
          if (chargeDate.getFullYear() === 2025) {
            carStats[car.id].totalExpenses += charge.amount || 0;
            
            const chargeMonth = chargeDate.getMonth();
            carStats[car.id].monthlyData[chargeMonth].expenses += charge.amount || 0;
          }
        }
      });

      // Calculate net profit and margin
      carStats[car.id].netProfit = carStats[car.id].totalRevenue - carStats[car.id].totalExpenses;
      carStats[car.id].profitMargin = carStats[car.id].totalRevenue > 0 ? 
        Math.round((carStats[car.id].netProfit / carStats[car.id].totalRevenue) * 100) : 0;

      // Calculate monthly profits
      carStats[car.id].monthlyData.forEach(month => {
        month.profit = month.revenue - month.expenses;
      });
    });

    return carStats;
  };
// Comprehensive Excel Export Function - Add this to your component
const exportAllDataToExcel = async () => {
  try {
    // Ensure all data is loaded
    await ensureAllDataLoaded();
    
    if (clients.length === 0 && cars.length === 0 && getAllReservations().length === 0 && 
        charges.length === 0 && oilChanges.length === 0) {
      alert('No data to export');
      return;
    }

    // Calculate summary data
    const totalRevenue = clients.reduce((sum, client) => sum + (client.total_amount || 0), 0) +
                        getAllReservations().reduce((sum, res) => sum + (res.total || 0), 0);
    const totalExpenses = charges.reduce((sum, charge) => sum + (charge.amount || 0), 0);
    const totalOilChangeCosts = oilChanges.reduce((sum, oil) => sum + (oil.cost || 0), 0);

    let htmlContent = `
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            table { border-collapse: collapse; width: 100%; margin-bottom: 30px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f0f0f0; font-weight: bold; }
            .sheet-title { font-size: 18px; font-weight: bold; margin: 20px 0 10px 0; color: #1e3a8a; }
            .summary { background-color: #f9f9f9; padding: 15px; margin-bottom: 20px; border: 2px solid #1e3a8a; }
          </style>
        </head>
        <body>
          <h1>WEMBLEY CAR - Complete Business Report</h1>
          <p>Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          
          <div class="summary">
            <h2>Business Summary</h2>
            <p><strong>Total Cars:</strong> ${cars.length}</p>
            <p><strong>Total Clients:</strong> ${clients.length}</p>
            <p><strong>Total Reservations:</strong> ${getAllReservations().length}</p>
            <p><strong>Total Revenue:</strong> ${totalRevenue.toLocaleString()} DHS</p>
            <p><strong>Total Expenses:</strong> ${totalExpenses.toLocaleString()} DHS</p>
            <p><strong>Oil Change Costs:</strong> ${totalOilChangeCosts.toLocaleString()} DHS</p>
            <p><strong>Net Profit:</strong> ${(totalRevenue - totalExpenses - totalOilChangeCosts).toLocaleString()} DHS</p>
          </div>
    `;

    // 1. CLIENT MANAGEMENT
    if (clients.length > 0) {
      htmlContent += `
        <div class="sheet-title">CLIENT MANAGEMENT (${clients.length} clients)</div>
        <table>
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Phone</th>
              <th>Car</th>
              <th>Start Date</th>
              <th>Start Time</th>
              <th>End Date</th>
              <th>End Time</th>
              <th>Total Amount (DHS)</th>
              <th>Advance Payment (DHS)</th>
              <th>Remaining Balance (DHS)</th>
              <th>Payment Status</th>
              <th>Current Status</th>
            </tr>
          </thead>
          <tbody>
      `;

      clients.forEach(client => {
        const currentDate = new Date();
        const endDate = new Date(client.end_date);
        const startDate = new Date(client.start_date);
        
        let status = '';
        if (currentDate < startDate) {
          status = 'PENDING';
        } else if (currentDate >= startDate && currentDate <= endDate) {
          status = 'ACTIVE';
        } else if (currentDate > endDate && client.full_payment) {
          status = 'COMPLETED';
        } else if (currentDate > endDate && !client.full_payment) {
          status = 'OVERDUE PAYMENT';
        }
        
        const paymentStatus = client.full_payment ? 'Paid Full' : 
                             client.advance_payment > 0 ? 'Partial Payment' : 'No Payment';
        const remainingBalance = (client.total_amount || 0) - (client.advance_payment || 0);
        
        htmlContent += `
          <tr>
            <td>${client.client_name || ''}</td>
            <td>${client.phone || 'N/A'}</td>
            <td>${client.car_name || ''}</td>
            <td>${formatDate(client.start_date)}</td>
            <td>${client.start_time || 'N/A'}</td>
            <td>${formatDate(client.end_date)}</td>
            <td>${client.end_time || 'N/A'}</td>
            <td>${client.total_amount || 0}</td>
            <td>${client.advance_payment || 0}</td>
            <td>${remainingBalance}</td>
            <td>${paymentStatus}</td>
            <td>${status}</td>
          </tr>
        `;
      });
      htmlContent += `</tbody></table>`;
    }

    // 2. CAR MANAGEMENT
    if (cars.length > 0) {
      htmlContent += `
        <div class="sheet-title">CAR MANAGEMENT (${cars.length} cars)</div>
        <table>
          <thead>
            <tr>
              <th>Car Name</th>
              <th>Plate Number</th>
              <th>Price per Day (DHS)</th>
              <th>Seats</th>
              <th>Fuel Type</th>
              <th>Current Status</th>
              <th>Active Bookings</th>
              <th>Total Revenue</th>
            </tr>
          </thead>
          <tbody>
      `;

      cars.forEach(car => {
        const hasBookings = bookings[car.id] && bookings[car.id].length > 0;
        const hasClients = clients.some(client => client.car_name === car.name);
        const carRevenue = clients.filter(c => c.car_name === car.name)
                                 .reduce((sum, c) => sum + (c.total_amount || 0), 0);
        
        htmlContent += `
          <tr>
            <td>${car.name}</td>
            <td>${car.plate_number}</td>
            <td>${car.price}</td>
            <td>${car.seats}</td>
            <td>${car.fuel}</td>
            <td>${hasBookings || hasClients ? 'In Use' : 'Available'}</td>
            <td>${(bookings[car.id] ? bookings[car.id].length : 0) + clients.filter(c => c.car_name === car.name).length}</td>
            <td>${carRevenue.toLocaleString()} DHS</td>
          </tr>
        `;
      });
      htmlContent += `</tbody></table>`;
    }

    // 3. RESERVATIONS
    const allReservations = getAllReservations();
    if (allReservations.length > 0) {
      htmlContent += `
        <div class="sheet-title">RESERVATIONS (${allReservations.length} reservations)</div>
        <table>
          <thead>
            <tr>
              <th>Car Name</th>
              <th>Customer Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Arrival Time</th>
              <th>Departure Time</th>
              <th>Total Amount (DHS)</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
      `;

      allReservations.forEach(reservation => {
        htmlContent += `
          <tr>
            <td>${reservation.carName}</td>
            <td>${reservation.customer.name}</td>
            <td>${reservation.customer.phone || 'N/A'}</td>
            <td>${reservation.customer.email || 'N/A'}</td>
            <td>${formatDate(reservation.start)}</td>
            <td>${formatDate(reservation.end)}</td>
            <td>${reservation.customer.arrivalTime || 'N/A'}</td>
            <td>${reservation.customer.departureTime || 'N/A'}</td>
            <td>${reservation.total || 0}</td>
            <td>${reservation.customer.remarks || 'N/A'}</td>
          </tr>
        `;
      });
      htmlContent += `</tbody></table>`;
    }

    // 4. CHARGES & EXPENSES
    if (charges.length > 0) {
      htmlContent += `
        <div class="sheet-title">CHARGES & EXPENSES (${charges.length} expenses)</div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Car</th>
              <th>Amount (DHS)</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
      `;

      charges.forEach(charge => {
        htmlContent += `
          <tr>
            <td>${formatDate(charge.date)}</td>
            <td>${charge.description}</td>
            <td>${charge.category}</td>
            <td>${charge.car_name || 'General'}</td>
            <td>${charge.amount}</td>
            <td>${charge.remarks || 'N/A'}</td>
          </tr>
        `;
      });
      htmlContent += `</tbody></table>`;
    }

    // 5. OIL CHANGES
    if (oilChanges.length > 0) {
      htmlContent += `
        <div class="sheet-title">OIL CHANGES (${oilChanges.length} records)</div>
        <table>
          <thead>
            <tr>
              <th>Car Name</th>
              <th>Plate Number</th>
              <th>Service Date</th>
              <th>Location</th>
              <th>Current KM</th>
              <th>Items Changed</th>
              <th>Cost (DHS)</th>
              <th>Next Service KM</th>
              <th>Status</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
      `;

      oilChanges.forEach(oil => {
        const statusInfo = getOilChangeStatus(oil);
        htmlContent += `
          <tr>
            <td>${oil.car_name}</td>
            <td>${oil.plate_number || 'N/A'}</td>
            <td>${formatDate(oil.date)}</td>
            <td>${oil.location || 'N/A'}</td>
            <td>${oil.current_km.toLocaleString()}</td>
            <td>${oil.items_changed || 'N/A'}</td>
            <td>${oil.cost || 'N/A'}</td>
            <td>${oil.next_service_km ? oil.next_service_km.toLocaleString() : 'N/A'}</td>
            <td>${statusInfo.status}</td>
            <td>${oil.remarks || 'N/A'}</td>
          </tr>
        `;
      });
      htmlContent += `</tbody></table>`;
    }

    htmlContent += `
        </body>
      </html>
    `;

    // Create and download the file
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel' 
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const fileName = `Wembley_Car_Complete_Report_${new Date().toISOString().split('T')[0]}.xls`;
    
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    const totalRecords = clients.length + cars.length + allReservations.length + charges.length + oilChanges.length;
    alert(`Successfully exported complete business report with ${totalRecords} total records to ${fileName}`);
    
  } catch (error) {
    console.error('Export error:', error);
    alert('Error exporting data. Please try again.');
  }
};
// Excel export function
  const exportClientsToExcel = () => {
    if (clients.length === 0) {
      alert('No clients to export');
      return;
    }

    let htmlContent = `
      <table border="1">
        <thead>
          <tr>
            <th>Client Name</th>
            <th>Phone</th>
            <th>Car</th>
            <th>Start Date</th>
            <th>Start Time</th>
            <th>End Date</th>
            <th>End Time</th>
            <th>Total Amount (DHS)</th>
            <th>Advance Payment (DHS)</th>
            <th>Remaining Balance (DHS)</th>
            <th>Payment Status</th>
            <th>Current Status</th>
          </tr>
        </thead>
        <tbody>
    `;

    clients.forEach(client => {
      const currentDate = new Date();
      const endDate = new Date(client.end_date);
      const startDate = new Date(client.start_date);
      
      let status = '';
      if (currentDate < startDate) {
        status = 'PENDING';
      } else if (currentDate >= startDate && currentDate <= endDate) {
        status = 'ACTIVE';
      } else if (currentDate > endDate && client.full_payment) {
        status = 'COMPLETED';
      } else if (currentDate > endDate && !client.full_payment) {
        status = 'OVERDUE PAYMENT';
      }
      
      const paymentStatus = client.full_payment ? 'Paid Full' : 
                           client.advance_payment > 0 ? 'Partial Payment' : 'No Payment';
      
      const remainingBalance = (client.total_amount || 0) - (client.advance_payment || 0);
      
      htmlContent += `
        <tr>
          <td>${client.client_name || ''}</td>
          <td>${client.phone || 'N/A'}</td>
          <td>${client.car_name || ''}</td>
          <td>${formatDate(client.start_date)}</td>
          <td>${client.start_time || 'N/A'}</td>
          <td>${formatDate(client.end_date)}</td>
          <td>${client.end_time || 'N/A'}</td>
          <td>${client.total_amount || 0}</td>
          <td>${client.advance_payment || 0}</td>
          <td>${remainingBalance}</td>
          <td>${paymentStatus}</td>
          <td>${status}</td>
        </tr>
      `;
    });

    htmlContent += `
        </tbody>
      </table>
    `;

    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel' 
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const fileName = `Wembley_Car_Clients_${new Date().toISOString().split('T')[0]}.xls`;
    
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    alert(`Successfully exported ${clients.length} clients to ${fileName}`);
  };
// Filter and availability handlers
  const handleShowAvailable = () => {
    if (!filterDates.start || !filterDates.end) {
      alert('Please select both start and end dates to filter available cars');
      return;
    }
    setShowAvailableOnly(true);
  };

  const clearFilter = () => {
    setShowAvailableOnly(false);
    setFilterDates({ start: '', end: '' });
  };

  // Client form handlers
  const handleClientSubmit = async () => {
    if (!clientFormData.clientName || !clientFormData.carName || !clientFormData.startDate || !clientFormData.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    const clientDataToSubmit = {
      ...clientFormData,
      startTime: clientFormData.startTime || null,
      endTime: clientFormData.endTime || null
    };

    if (editingClient) {
      const success = await updateClient(clientDataToSubmit);
      if (success) {
        alert('Client updated successfully!');
        await loadClients();
        setEditingClient(null);
      }
    } else {
      const success = await saveClient(clientDataToSubmit);
      if (success) {
        alert('Client added successfully!');
        await loadClients();
      }
    }
    
    setShowClientForm(false);
   setClientFormData({
  clientName: '', phone: '', carName: '', plateNumber: '', startDate: '', startTime: '', endDate: '', endTime: '',
  totalAmount: 0, advancePayment: 0, fullPayment: false, remarks: ''
});
  };

  const handleEditClient = (client) => {
  setClientFormData({
    clientName: client.client_name,
    phone: client.phone || '',
    carName: client.car_name,
    startDate: client.start_date,
    startTime: client.start_time || '',
    endDate: client.end_date,
    endTime: client.end_time || '',
    totalAmount: client.total_amount || 0,
    advancePayment: client.advance_payment || 0,
    fullPayment: client.full_payment || false,
    remarks: client.remarks || ''
  });
    setEditingClient(client);
    setShowClientForm(true);
  };

  const handleDeleteClient = async (client) => {
    if (window.confirm(`Are you sure you want to delete ${client.client_name}?`)) {
      const success = await deleteClient(client.id);
      if (success) {
        alert('Client deleted successfully!');
        await loadClients();
      }
    }
  };

  // Charge form handlers
  const handleChargeSubmit = async () => {
  if (!chargeFormData.description || !chargeFormData.date || !chargeFormData.amount) {
    alert('Please fill in all required fields');
    return;
  }

  let success = false;
  
  if (editingCharge) {
    success = await updateCharge(chargeFormData);
    if (success) {
      alert('Charge updated successfully!');
      setEditingCharge(null);
    }
  } else {
    success = await saveCharge(chargeFormData);
    if (success) {
      alert('Charge added successfully!');
    }
  }
  
  if (success) {
    await loadCharges(); // Reload the charges list
    setShowChargeForm(false);
    setChargeFormData({
      description: '', date: '', amount: 0, carId: '', carName: '', 
      plateNumber: '', remarks: '', category: 'maintenance'
    });
  }
};
  const handleEditCharge = (charge) => {
    setChargeFormData({
      description: charge.description,
      date: charge.date,
      amount: charge.amount,
      carId: charge.car_id || '',
      carName: charge.car_name || '',
      remarks: charge.remarks || '',
      category: charge.category
    });
    setEditingCharge(charge);
    setShowChargeForm(true);
  };

  const handleDeleteCharge = async (charge) => {
    if (window.confirm(`Are you sure you want to delete this charge: ${charge.description}?`)) {
      const success = await deleteCharge(charge.id);
      if (success) {
        alert('Charge deleted successfully!');
        await loadCharges();
      }
    }
  };
// Oil Change form handlers
const handleOilChangeSubmit = async () => {
  if (!oilChangeFormData.carId || !oilChangeFormData.date || !oilChangeFormData.currentKm) {
    alert('Please fill in all required fields (Car, Date, Current KM)');
    return;
  }

  if (editingOilChange) {
    const success = await updateOilChange(oilChangeFormData);
    if (success) {
      alert('Oil change updated successfully!');
      await loadOilChanges();
      setEditingOilChange(null);
    }
  } else {
    const success = await saveOilChange(oilChangeFormData);
    if (success) {
      alert('Oil change added successfully!');
      await loadOilChanges();
    }
  }
  
  setShowOilChangeForm(false);
  setOilChangeFormData({
    carId: '', carName: '', plateNumber: '', date: '', location: '', 
    currentKm: 0, itemsChanged: '', cost: 0, nextServiceKm: 0, remarks: ''
  });
};

const handleEditOilChange = (oilChange) => {
  setOilChangeFormData({
    carId: oilChange.car_id,
    carName: oilChange.car_name,
    plateNumber: oilChange.plate_number || '',
    date: oilChange.date,
    location: oilChange.location || '',
    currentKm: oilChange.current_km,
    itemsChanged: oilChange.items_changed || '',
    cost: oilChange.cost || 0,
    nextServiceKm: oilChange.next_service_km || 0,
    remarks: oilChange.remarks || ''
  });
  setEditingOilChange(oilChange);
  setShowOilChangeForm(true);
};

const handleDeleteOilChange = async (oilChange) => {
  if (window.confirm(`Are you sure you want to delete this oil change record for ${oilChange.car_name}?`)) {
    const success = await deleteOilChange(oilChange.id);
    if (success) {
      alert('Oil change deleted successfully!');
      await loadOilChanges();
    }
  }
};
// Car management handlers
  const handleAddCar = async () => {
    if (!carFormData.name || !carFormData.plate_number || carFormData.price <= 0) {
      alert('Please fill in all required fields');
      return;
    }

    const success = await saveCar({
  name: carFormData.name.toUpperCase(),
  plate_number: carFormData.plate_number,
  price: carFormData.price,
  seats: carFormData.seats,
  fuel: carFormData.fuel
});

    if (success) {
    alert('Car added successfully!');
    await loadCars();
    setShowCarForm(false);
    setCarFormData({
      name: '', plate_number: '', price: 0, seats: 5, fuel: 'Gasoline', photos: []
    });
    
    // Clear photo states
    setPhotoFiles([]);
    setPhotoPreviewUrls([]);
  }
  };

const handleEditCar = (car) => {
  setCarFormData({
    name: car.name || '',
    plate_number: car.plate_number || '',
    price: car.price || 0,
    seats: car.seats || 5,
    fuel: car.fuel || 'Gasoline',
    photos: car.photos || []
  });
  
  // Set existing photos as previews
  if (car.photos && car.photos.length > 0) {
    setPhotoPreviewUrls(car.photos);
  } else {
    setPhotoPreviewUrls([]);
  }
  setPhotoFiles([]);
  
  setEditingCar(car);
  setShowCarForm(true);
};
  const handleUpdateCar = async () => {
// Add this debug code temporarily
  console.log('Car Form Data:', carFormData);
  console.log('Name:', carFormData.name, 'Type:', typeof carFormData.name);
  console.log('Plate:', carFormData.plate_number, 'Type:', typeof carFormData.plate_number);
  console.log('Price:', carFormData.price, 'Type:', typeof carFormData.price);
    if (!carFormData.name || !carFormData.plate_number || carFormData.price <= 0) {
  alert('Please fill in all required fields');
  return;
}
    const success = await updateCar({
  name: carFormData.name.toUpperCase(),
  plate_number: carFormData.plate_number,  // Fixed
  price: carFormData.price,
  seats: carFormData.seats,
  fuel: carFormData.fuel
}, editingCar.id);

   if (success) {
    alert('Car updated successfully!');
    await loadCars();
    setShowCarForm(false);
    setEditingCar(null);
    setCarFormData({
      name: '', plate_number: '', price: 0, seats: 5, fuel: 'Gasoline', photos: []
    });
    
    // Clear photo states
    setPhotoFiles([]);
    setPhotoPreviewUrls([]);
  }
  };

  const handleDeleteCar = async (carToDelete) => {
    const hasBookings = bookings[carToDelete.id] && bookings[carToDelete.id].length > 0;
    const hasClients = clients.some(client => client.car_name === carToDelete.name);

    if (hasBookings || hasClients) {
      alert(`Cannot delete ${carToDelete.name} because it has active bookings or client reservations.`);
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${carToDelete.name}?`)) {
      const success = await deleteCar(carToDelete.id);
      if (success) {
        alert('Car deleted successfully!');
        await loadCars();
      }
    }
  };

// Booking form handlers
  const handleBooking = async () => {
    if (!selectedCar || !selectedDates.start || !selectedDates.end || !customerInfo.name) {
      alert('Please fill in all required fields');
      return;
    }

    const hasConflict = checkDateConflict(
      selectedDates.start, 
      selectedDates.end, 
      selectedCar.id, 
      editingReservation ? editingReservation.id : null
    );

    if (hasConflict) {
      alert('These dates conflict with an existing reservation. Please choose different dates.');
      return;
    }

    if (editingReservation) {
  const updatedBooking = {
    ...editingReservation,
    carId: selectedCar.id,  // ADD THIS LINE - Update to new car ID
    start: selectedDates.start,
    end: selectedDates.end,
    customer: customerInfo,
    total: calculateTotal(),
    carName: selectedCar.name,
    carType: selectedCar.type
  };

      const success = await updateBooking(updatedBooking);
      if (success) {
        alert('Reservation updated successfully!');
        await loadBookings();
        setEditingReservation(null);
      }
    } else {
      const newBooking = {
        carId: selectedCar.id,
        start: selectedDates.start,
        end: selectedDates.end,
        customer: customerInfo,
        total: calculateTotal(),
        carName: selectedCar.name,
        carType: selectedCar.type
      };

      const success = await saveBooking(newBooking);
      if (success) {
        alert('Booking confirmed successfully!');
        await loadBookings();
      }
    }
    
    setShowBookingForm(false);
    setShowReservations(false);
    setShowStats(false);
    setSelectedCar(null);
    setSelectedDates({ start: '', end: '' });
    setCustomerInfo({ name: '', email: '', phone: '', arrivalTime: '', departureTime: '', remarks: '' });
  };

  const handleEditReservation = (reservation) => {
    const car = cars.find(c => c.id === reservation.carId);
    setSelectedCar(car);
    setSelectedDates({ start: reservation.start, end: reservation.end });
    setCustomerInfo(reservation.customer);
    setEditingReservation(reservation);
    setShowBookingForm(true);
    setShowReservations(false);
    setShowStats(false);
  };

  const handleDeleteReservation = async (reservationToDelete) => {
    if (window.confirm('Are you sure you want to delete this reservation?')) {
      const success = await deleteBookingFromDB(reservationToDelete.id);
      if (success) {
        alert('Reservation deleted successfully!');
        await loadBookings();
      }
    }
  };
// useEffect hooks
  useEffect(() => {
  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Load dismissed alerts from localStorage
     const { data: alertsData, error: alertsError } = await supabase
  .from('dismissed_alerts')
  .select('client_id, dismissed');

if (!alertsError && alertsData) {
  const dismissedMap = {};
  alertsData.forEach(alert => {
    if (alert.dismissed) {
      dismissedMap[alert.client_id] = true;
    }
  });
  setDismissedAlerts(dismissedMap);
}
      
      await Promise.all([
        loadCars(),
        loadBookings()
      ]);
    } finally {
      setLoading(false);
    }
  };
  
  loadInitialData();
}, []);

useEffect(() => {
  if (showStats) {
    ensureAllDataLoaded();
  }
}, [showStats]);

useEffect(() => {
  if (showClients && !dataLoaded.clients) {
    loadClients();
  }
}, [showClients]);

useEffect(() => {
  if (showCharges && !dataLoaded.charges) {
    loadCharges();
  }
}, [showCharges]);

useEffect(() => {
  if (showCarManagement && !dataLoaded.cars) {
    loadCars();
  }
}, [showCarManagement]);
  useEffect(() => {
    if (clientFormData.startDate && clientFormData.endDate && clientFormData.carName && clientFormData.totalAmount === 0) {
      const suggested = calculateSuggestedTotal();
      setClientFormData(prev => ({...prev, totalAmount: suggested}));
    }
  }, [clientFormData.startDate, clientFormData.endDate, clientFormData.carName]);

if (!isLoggedIn) {
  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e3a8a' }}>
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '10px', textAlign: 'center' }}>
        <h2>WEMBLEY CAR - Enter Password</h2>
        <input 
          type="password" 
          placeholder="Enter password"
          style={{ padding: '10px', fontSize: '16px', marginRight: '10px' }}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleLogin(e.target.value);
            }
          }}
        />
        <button 
          onClick={(e) => {
            const input = e.target.previousElementSibling;
            handleLogin(input.value);
          }}
          style={{ padding: '10px 20px', fontSize: '16px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px' }}
        >
          Login
        </button>
      </div>
    </div>
  );
}

return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', fontFamily: 'Arial, sans-serif' }}>
      
      {loading && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
          alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '10px' }}>⏳</div>
            <div>Loading...</div>
          </div>
        </div>
      )}
{/* Available Periods View */}
{showFreePeriods && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>🗓️ Available Periods</h2>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => {
            setShowReservations(true);
            setShowFreePeriods(false);
            setShowOilChanges(false); setShowOilChangeForm(false);
          }}
          style={{
            backgroundColor: '#059669', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          📋 Back to Reservations
        </button>
        <button
          onClick={() => setShowFreePeriods(false)}
          style={{
            backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>

    {(() => {
      const freePeriods = getCarFreePeriods();
      const hasAvailablePeriods = Object.values(freePeriods).some(car => car.periods.length > 0);

      if (!hasAvailablePeriods) {
        return (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📅</div>
            <p>All cars are currently booked. No available periods found.</p>
            <p style={{ fontSize: '14px', marginTop: '10px' }}>
              Check back later or add more cars to your fleet.
            </p>
          </div>
        );
      }

      return (
        <div style={{ display: 'grid', gap: '20px' }}>
          {Object.entries(freePeriods).map(([carId, carData]) => {
            if (carData.periods.length === 0) return null;

            return (
              <div key={carId} style={{
                border: '1px solid #e5e7eb', borderRadius: '10px', padding: '20px',
                backgroundColor: '#f9fafb'
              }}>
                <div style={{ 
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                  marginBottom: '15px', paddingBottom: '10px', borderBottom: '2px solid #e5e7eb' 
                }}>
                  <h3 style={{ margin: 0, color: '#1e3a8a', fontSize: '18px', fontWeight: 'bold' }}>
                    {carData.carName}
                  </h3>
                  <div style={{
                    backgroundColor: '#dcfce7', color: '#166534', padding: '5px 12px',
                    borderRadius: '15px', fontSize: '12px', fontWeight: 'bold'
                  }}>
                    {carData.price} DHS/day
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '10px' }}>
                  {carData.periods.map((period, index) => {
                    const startDate = new Date(period.start);
                    const endDate = new Date(period.end);
                    const isCurrentPeriod = startDate <= new Date() && endDate >= new Date();
                    const potentialRevenue = period.days * carData.price;

                    return (
                      <div key={index} style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                        gap: '15px', padding: '15px',
                        backgroundColor: isCurrentPeriod ? '#f0f9ff' : '#ffffff',
                        border: isCurrentPeriod ? '2px solid #0ea5e9' : '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}>
                        <div>
                          <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>
                            📅 Period
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                          </div>
                          {isCurrentPeriod && (
                            <div style={{
                              fontSize: '11px', color: '#0369a1', fontWeight: 'bold',
                              marginTop: '3px'
                            }}>
                              📍 Available Now
                            </div>
                          )}
                        </div>

                        <div>
                          <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>
                            ⏱️ Duration
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            {period.days} day{period.days !== 1 ? 's' : ''}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>
                            💰 Potential Revenue
                          </div>
                          <div style={{ fontSize: '14px', color: '#059669', fontWeight: 'bold' }}>
                            {potentialRevenue.toLocaleString()} DHS
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <button
                            onClick={() => {
                              const car = cars.find(c => c.id == carId);
                              if (car) {
                                setSelectedCar(car);
                                setSelectedDates({
                                  start: startDate.toISOString().split('T')[0],
                                  end: endDate.toISOString().split('T')[0]
                                });
                                setShowBookingForm(true);
                                setShowFreePeriods(false);
                              }
                            }}
                            style={{
                              backgroundColor: '#1e3a8a', color: 'white', border: 'none',
                              padding: '8px 16px', borderRadius: '5px', cursor: 'pointer',
                              fontSize: '12px', fontWeight: 'bold'
                            }}
                          >
                            📅 Book This Period
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{
                  marginTop: '15px', padding: '10px', backgroundColor: '#f0f9ff',
                  borderRadius: '6px', fontSize: '12px', color: '#0369a1'
                }}>
                  💡 Total available: {carData.periods.reduce((sum, p) => sum + p.days, 0)} days 
                  • Potential revenue: {carData.periods.reduce((sum, p) => sum + (p.days * carData.price), 0).toLocaleString()} DHS
                </div>
              </div>
            );
          })}
        </div>
      );
    })()}
  </div>
)}
      {/* Header */}
<div style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '20px' }}>
  <div style={{ 
    maxWidth: '1200px', margin: '0 auto', display: 'flex', 
    justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' 
  }}>
    <h1 style={{ 
      margin: 0, fontSize: '32px', fontWeight: 'bold', letterSpacing: '2px',
      textShadow: '2px 2px 4px rgba(0,0,0,0.3)', fontFamily: '"Trebuchet MS", Arial, sans-serif'
    }}>
      🚗 WEMBLEY CAR
    </h1>
    
    {/* Stats and Alerts Row */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
      <span style={{ 
        backgroundColor: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '20px', 
        fontSize: '14px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)'
      }}>
        {cars.length} Cars Available
      </span>
      {/* Upcoming Reservations (Next 2 Days) - BLUE */}
{(() => {
  const now = new Date();
  const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
  const todayStr = localDate.toISOString().split('T')[0];
  
  const twoDaysDate = new Date(localDate);
  twoDaysDate.setDate(twoDaysDate.getDate() + 2);
  const twoDaysStr = twoDaysDate.toISOString().split('T')[0];
  
  // Count ONLY from bookings/reservations, NOT from clients
  const upcomingReservations = [];
  Object.values(bookings).forEach(carBookings => {
    carBookings.forEach(booking => {
      if (booking.start >= todayStr && booking.start <= twoDaysStr) {
        upcomingReservations.push(booking);
      }
    });
  });
  
  if (upcomingReservations.length > 0) {
    return (
      <div 
        onClick={() => {
          setShowReservations(true);  // CHANGED: Show Reservations instead of Clients
          setShowClients(false);
          setShowClientForm(false);
          setShowFreePeriods(false);
          setShowStats(false);
          setShowCharges(false);
          setShowCarManagement(false);
          setShowDocuments(false);
          setShowOilChanges(false);
        }}
        style={{ 
          backgroundColor: '#dbeafe', 
          color: '#1e40af', 
          padding: '6px 12px', 
          borderRadius: '15px', 
          fontSize: '12px', 
          fontWeight: 'bold',
          border: '2px solid #3b82f6', 
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = '#bfdbfe';
          e.target.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = '#dbeafe';
          e.target.style.transform = 'scale(1)';
        }}
      >
        📅 {upcomingReservations.length} reservation{upcomingReservations.length > 1 ? 's' : ''} in next 2 days
      </div>
    );
  }
  return null;
})()}
{/* Document Expiration Alert - ORANGE */}
{(() => {
  const today = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(today.getDate() + 7);
  
  const expiringDocuments = documents.filter(doc => {
    const endDate = new Date(doc.end_date);
    return endDate >= today && endDate <= sevenDaysFromNow;
  });
  
  if (expiringDocuments.length > 0) {
    return (
      <div 
        onClick={() => {
          setShowDocuments(true);
          setShowReservations(false);
          setShowClients(false);
          setShowClientForm(false);
          setShowFreePeriods(false);
          setShowStats(false);
          setShowCharges(false);
          setShowCarManagement(false);
          setShowDocumentForm(false);
          setShowOilChanges(false);
          setShowOilChangeForm(false);
        }}
        style={{ 
          backgroundColor: '#fed7aa', 
          color: '#9a3412', 
          padding: '6px 12px', 
          borderRadius: '15px', 
          fontSize: '12px', 
          fontWeight: 'bold',
          border: '2px solid #f97316', 
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.target.style.backgroundColor = '#fdba74';
          e.target.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.target.style.backgroundColor = '#fed7aa';
          e.target.style.transform = 'scale(1)';
        }}
      >
        ⚠️ {expiringDocuments.length} document{expiringDocuments.length > 1 ? 's' : ''} expiring soon
      </div>
    );
  }
  return null;
})()}
      {/* Arriving Tomorrow Alert - YELLOW */}
      {(() => {
        const tomorrowArrivals = getArrivingTomorrow();
		// DEBUG - ADD THESE 3 LINES
  console.log('Tomorrow arrivals:', tomorrowArrivals);
  console.log('Clients:', clients);
  console.log('Tomorrow date:', new Date().toISOString().split('T')[0]);
        if (tomorrowArrivals.length > 0) {
          return (
            <div 
              onClick={() => {
                setShowClients(true);
                setShowReservations(false);
                setShowClientForm(false);
                setShowFreePeriods(false);
                setShowStats(false);
                setShowCharges(false);
                setShowCarManagement(false);
                setShowDocuments(false);
                setShowOilChanges(false);
              }}
              style={{ 
                backgroundColor: '#fef3c7', 
                color: '#92400e', 
                padding: '6px 12px', 
                borderRadius: '15px', 
                fontSize: '12px', 
                fontWeight: 'bold',
                border: '2px solid #f59e0b', 
                animation: 'pulse 2s infinite',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fde68a';
                e.target.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#fef3c7';
                e.target.style.transform = 'scale(1)';
              }}
            >
              ⚠️ {tomorrowArrivals.length} car{tomorrowArrivals.length > 1 ? 's' : ''} returning TOMORROW
            </div>
          );
        }
        return null;
      })()}
      
      {/* Arriving Today Alert - RED */}
      {(() => {
        const todayArrivals = getArrivingToday();
        if (todayArrivals.length > 0) {
          return (
            <div 
              onClick={() => {
                setShowClients(true);
                setShowReservations(false);
                setShowClientForm(false);
                setShowFreePeriods(false);
                setShowStats(false);
                setShowCharges(false);
                setShowCarManagement(false);
                setShowDocuments(false);
                setShowOilChanges(false);
              }}
              style={{ 
                backgroundColor: '#fee2e2', 
                color: '#991b1b', 
                padding: '6px 12px', 
                borderRadius: '15px', 
                fontSize: '12px', 
                fontWeight: 'bold',
                border: '2px solid #dc2626', 
                animation: 'pulse 2s infinite',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fecaca';
                e.target.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#fee2e2';
                e.target.style.transform = 'scale(1)';
              }}
            >
              🚨 {todayArrivals.length} car{todayArrivals.length > 1 ? 's' : ''} returning TODAY
            </div>
          );
        }
        return null;
      })()}
    </div>

    {/* Navigation Buttons - Modern Grid Layout */}
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
      gap: '12px', 
      width: '100%', 
      marginTop: '20px',
      maxWidth: '1000px'
    }}>
      
      {/* Management Section */}
      <div style={{ 
        backgroundColor: 'rgba(255,255,255,0.1)', 
        borderRadius: '15px', 
        padding: '15px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <h3 style={{ 
          margin: '0 0 12px 0', 
          fontSize: '14px', 
          color: 'rgba(255,255,255,0.8)',
          textAlign: 'center',
          fontWeight: '600'
        }}>
          📋 Management
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={() => {
              setShowReservations(!showReservations);
              setShowClients(false); setShowClientForm(false); setShowFreePeriods(false);
              setShowStats(false); setShowCharges(false); setShowCarManagement(false);
              setShowDocuments(false); setShowDocumentForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false);
			   setShowInvoices(false);
              setShowInvoiceEditForm(false);
            }}
            style={{
              backgroundColor: showReservations ? '#10b981' : 'rgba(16, 185, 129, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showReservations ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none'
            }}
          >
            📋 Reservations ({getAllReservations().length})
          </button>
          
          <button
            onClick={() => {
              setShowClients(!showClients);
              setShowReservations(false); setShowClientForm(false); setShowFreePeriods(false);
              setShowStats(false); setShowCharges(false); setShowCarManagement(false);
              setShowDocuments(false); setShowDocumentForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false); setShowInvoices(false);
              setShowInvoiceEditForm(false);
            }}
            style={{
              backgroundColor: showClients ? '#7c3aed' : 'rgba(124, 58, 237, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showClients ? '0 4px 12px rgba(124, 58, 237, 0.4)' : 'none'
            }}
          >
            👥 Clients
          </button>

          <button
            onClick={() => {
              setShowCarManagement(!showCarManagement);
              setShowReservations(false); setShowClients(false); setShowClientForm(false);
              setShowFreePeriods(false); setShowStats(false); setShowCharges(false);
              setShowDocuments(false); setShowDocumentForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false); setShowInvoices(false);
              setShowInvoiceEditForm(false);
            }}
            style={{
              backgroundColor: showCarManagement ? '#8b5cf6' : 'rgba(139, 92, 246, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showCarManagement ? '0 4px 12px rgba(139, 92, 246, 0.4)' : 'none'
            }}
          >
            🚗 Fleet
          </button>
        </div>
      </div>

      {/* Financial Section */}
      <div style={{ 
        backgroundColor: 'rgba(255,255,255,0.1)', 
        borderRadius: '15px', 
        padding: '15px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <h3 style={{ 
          margin: '0 0 12px 0', 
          fontSize: '14px', 
          color: 'rgba(255,255,255,0.8)',
          textAlign: 'center',
          fontWeight: '600'
        }}>
          💰 Financial
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={() => {
              setShowStats(true);
              setShowReservations(false); setShowClients(false); setShowClientForm(false);
              setShowFreePeriods(false); setShowCharges(false); setShowChargeForm(false);
              setShowCarManagement(false); setShowCarForm(false); setShowBookingForm(false);
              setShowDocuments(false); setShowDocumentForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false); setShowInvoices(false);
              setShowInvoiceEditForm(false);
            }}
            style={{
              backgroundColor: showStats ? '#f59e0b' : 'rgba(245, 158, 11, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showStats ? '0 4px 12px rgba(245, 158, 11, 0.4)' : 'none'
            }}
          >
            📊 Analytics
          </button>

          <button
            onClick={() => {
              setShowCharges(true);
              setShowReservations(false); setShowClients(false); setShowClientForm(false);
              setShowFreePeriods(false); setShowStats(false); setShowCarManagement(false);
              setShowDocuments(false); setShowDocumentForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false); setShowInvoices(false);
              setShowInvoiceEditForm(false);
            }}
            style={{
              backgroundColor: showCharges ? '#dc2626' : 'rgba(220, 38, 38, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showCharges ? '0 4px 12px rgba(220, 38, 38, 0.4)' : 'none'
            }}
          >
            💳 Expenses
          </button>

          <button
            onClick={async () => {
              await ensureAllDataLoaded();
              exportAllDataToExcel();
            }}
            style={{
              backgroundColor: 'rgba(5, 150, 105, 0.9)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              background: 'linear-gradient(45deg, #059669, #10b981)'
            }}
          >
            📊 Export Report
          </button>
        </div>
      </div>

      {/* Documents & Maintenance Section */}
      <div style={{ 
        backgroundColor: 'rgba(255,255,255,0.1)', 
        borderRadius: '15px', 
        padding: '15px',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <h3 style={{ 
          margin: '0 0 12px 0', 
          fontSize: '14px', 
          color: 'rgba(255,255,255,0.8)',
          textAlign: 'center',
          fontWeight: '600'
        }}>
          📄 Operations
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={async () => {
              setShowDocuments(!showDocuments);
              setShowReservations(false); setShowClients(false); setShowClientForm(false);
              setShowFreePeriods(false); setShowStats(false); setShowCharges(false);
              setShowCarManagement(false); setShowCarForm(false); setShowBookingForm(false);
              setShowChargeForm(false);
              setShowOilChanges(false); setShowOilChangeForm(false); setShowInvoices(false);
              setShowInvoiceEditForm(false);
              
              if (!showDocuments) {
                await loadDocuments();
              }
            }}
            style={{
              backgroundColor: showDocuments ? '#059669' : 'rgba(5, 150, 105, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showDocuments ? '0 4px 12px rgba(5, 150, 105, 0.4)' : 'none'
            }}
          >
            📄 Documents
          </button>
		  <button
  onClick={async () => {
    // Close EVERYTHING first
    setShowReservations(false);
    setShowClients(false);
    setShowClientForm(false);
    setShowFreePeriods(false);
    setShowStats(false);
    setShowCharges(false);
    setShowChargeForm(false);
    setShowCarManagement(false);
    setShowCarForm(false);
    setShowBookingForm(false);
    setShowDocuments(false);
    setShowDocumentForm(false);
    setShowOilChanges(false);
    setShowOilChangeForm(false);
	setShowInvoices(false);
    setShowInvoiceEditForm(false);
    
    // Then open ONLY invoices
    setShowInvoices(true);
    
    // Load invoice data
    await loadInvoices();
  }}
  style={{
    backgroundColor: showInvoices ? '#8b5cf6' : 'rgba(139, 92, 246, 0.8)',
    color: 'white', border: 'none', padding: '8px 12px',
    borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
    fontWeight: '500', transition: 'all 0.3s ease',
    boxShadow: showInvoices ? '0 4px 12px rgba(139, 92, 246, 0.4)' : 'none'
  }}
>
  🧾 Factures
</button>
          <button
            onClick={async () => {
              setShowOilChanges(!showOilChanges);
              setShowReservations(false); setShowClients(false); setShowClientForm(false);
              setShowFreePeriods(false); setShowStats(false); setShowCharges(false);
              setShowCarManagement(false); setShowCarForm(false); setShowBookingForm(false);
              setShowChargeForm(false); setShowDocuments(false); setShowDocumentForm(false);
			   setShowInvoices(false);
              setShowInvoiceEditForm(false);
			  
              
              if (!showOilChanges) {
                await loadOilChanges();
              }
            }}
            style={{
              backgroundColor: showOilChanges ? '#16a34a' : 'rgba(22, 163, 74, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease',
              boxShadow: showOilChanges ? '0 4px 12px rgba(22, 163, 74, 0.4)' : 'none'
            }}
          >
            🔧 Maintenance
          </button>

          <button
            onClick={async () => {
              setDataLoaded({
                cars: false,
                bookings: false,
                clients: false,
                charges: false,
                documents: false,
                oilChanges: false
              });
              
              setLoading(true);
              try {
                await Promise.all([
                  loadCars(),
                  loadBookings(),
                  loadClients(),
                  loadCharges(),
                  loadDocuments(),
                  loadOilChanges()
                ]);
              } finally {
                setLoading(false);
              }
            }}
            style={{
              backgroundColor: 'rgba(139, 92, 246, 0.8)',
              color: 'white', border: 'none', padding: '8px 12px',
              borderRadius: '8px', cursor: 'pointer', fontSize: '13px',
              fontWeight: '500', transition: 'all 0.3s ease'
            }}
          >
            🔄 Refresh
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
{/* Car Management */}
        {showCarManagement && !showCarForm && (
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e3a8a' }}>🚗 Car Management ({cars.length})</h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => setShowCarForm(true)}
                  style={{
                    backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
                    borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  ➕ Add New Car
                </button>
                <button
                  onClick={() => setShowCarManagement(false)}
                  style={{
                    backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
                    borderRadius: '5px', cursor: 'pointer'
                  }}
                >
                  ✕ Close
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f3f4f6' }}>
                    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Plate Number</th>
                    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Price/Day</th>
                    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Seats</th>
                    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Fuel</th>
                    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((car, index) => {
  const hasBookings = bookings[car.id] && bookings[car.id].length > 0;
  const hasClients = clients.some(client => client.car_name === car.name);
  const today = new Date().toISOString().split('T')[0];

  // Check if currently rented
  const isCurrentlyRented = clients.some(client => {
    if (client.car_name === car.name) {
      return today >= client.start_date && today <= client.end_date;
    }
    return false;
  }) || (bookings[car.id] && bookings[car.id].some(booking => {
    return today >= booking.start && today <= booking.end;
  }));

  const canDelete = !hasBookings && !hasClients;

  return (
    <tr key={car.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>                        <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                          {car.name}
                        </td>
                        <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
  {car.plate_number}
</td>
                        <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#059669', fontWeight: 'bold' }}>
                          {car.price} DHS
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                          {car.seats}
                        </td>
                        <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                          {car.fuel}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
  <span style={{
    backgroundColor: isCurrentlyRented ? '#fee2e2' : canDelete ? '#dcfce7' : '#fef3c7',
    color: isCurrentlyRented ? '#dc2626' : canDelete ? '#166534' : '#92400e',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold'
  }}>
    {isCurrentlyRented ? 'Currently Rented' : canDelete ? 'Available' : 'Has Bookings'}
  </span>
</td>
{/* Photos Column */}
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                          {car.photos && car.photos.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                              <div style={{ display: 'flex', gap: '5px', marginBottom: '5px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                {car.photos.slice(0, 2).map((photo, photoIndex) => (
                                  <img 
                                    key={photoIndex}
                                    src={photo} 
                                    alt={`${car.name} ${photoIndex + 1}`}
                                    style={{ 
                                      width: '40px', 
                                      height: '40px', 
                                      objectFit: 'cover', 
                                      borderRadius: '5px',
                                      border: '1px solid #d1d5db',
                                      cursor: 'pointer'
                                    }}
                                    onClick={() => window.open(photo, '_blank')}
                                    title="Click to view full size"
                                  />
                                ))}
                              </div>
                              <span style={{ fontSize: '11px', color: '#059669', fontWeight: 'bold' }}>
                                📸 {car.photos.length} photo{car.photos.length > 1 ? 's' : ''}
                              </span>
                              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'center' }}>
  <button
    onClick={() => shareCarOnWhatsApp(car)}
    style={{
      backgroundColor: '#25D366', 
      color: 'white', 
      border: 'none', 
      padding: '5px 10px',
      borderRadius: '5px', 
      cursor: 'pointer', 
      fontSize: '11px', 
      fontWeight: 'bold',
      display: 'flex', 
      alignItems: 'center', 
      gap: '3px',
      transition: 'background-color 0.2s'
    }}
    onMouseEnter={(e) => e.target.style.backgroundColor = '#20BA5A'}
    onMouseLeave={(e) => e.target.style.backgroundColor = '#25D366'}
    title="Share on WhatsApp"
  >
    💬
  </button>
  
  <button
    onClick={() => downloadCarPhotos(car)}
    style={{
      backgroundColor: '#3b82f6', 
      color: 'white', 
      border: 'none', 
      padding: '5px 10px',
      borderRadius: '5px', 
      cursor: 'pointer', 
      fontSize: '11px', 
      fontWeight: 'bold',
      display: 'flex', 
      alignItems: 'center', 
      gap: '3px',
      transition: 'background-color 0.2s'
    }}
    onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
    onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
    title="Download photos"
  >
    📥
  </button>
</div>
                            </div>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#9ca3af' }}>No photos</span>
                          )}
                        </td>

                        {/* Actions Column */}
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                          <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                            <button
                              onClick={() => handleEditCar(car)}
                              style={{
                                backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px',
                                borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                              }}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCar(car)}
                              disabled={!canDelete}
                              style={{
                                backgroundColor: canDelete ? '#ef4444' : '#9ca3af', 
                                color: 'white', border: 'none', padding: '5px 10px',
                                borderRadius: '3px', cursor: canDelete ? 'pointer' : 'not-allowed', 
                                fontSize: '12px', opacity: canDelete ? 1 : 0.5
                              }}
                              title={!canDelete ? 'Cannot delete car with active bookings' : ''}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
{/* Car Form */}
        {showCarForm && (
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e3a8a' }}>
                {editingCar ? '✏️ Edit Car' : '🚗 Add New Car'}
              </h2>
             <button
  onClick={() => {
    setShowCarForm(false);
    setEditingCar(null);
    setCarFormData({
      name: '', plate_number: '', price: 0, seats: 5, fuel: 'Gasoline', photos: []
    });
    
    // Clear photo states
    setPhotoFiles([]);
    setPhotoPreviewUrls([]);
  }}
  style={{
    backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
    borderRadius: '5px', cursor: 'pointer'
  }}
>
  ✕ Cancel
</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Car Name *
                </label>
                <input
                  type="text"
                  value={carFormData.name}
                  onChange={(e) => setCarFormData(prev => ({...prev, name: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="e.g., TOYOTA CAMRY BLANCHE"
                />
              </div>

            <div>
  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
    Plate Number *
  </label>
  <input
    type="text"
    value={carFormData.plate_number}
    onChange={(e) => setCarFormData(prev => ({...prev, plate_number: e.target.value.toUpperCase()}))}
    style={{
      width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
      fontSize: '14px'
    }}
    placeholder="e.g., 123456-A-01"
  />
</div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Price per Day (DHS) *
                </label>
                <input
                  type="number"
                  value={carFormData.price}
                  onChange={(e) => setCarFormData(prev => ({...prev, price: parseFloat(e.target.value) || 0}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="250"
                  min="0"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Seats
                </label>
                <select
                  value={carFormData.seats}
                  onChange={(e) => setCarFormData(prev => ({...prev, seats: parseInt(e.target.value)}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                >
                  <option value="2">2 Seats</option>
                  <option value="4">4 Seats</option>
                  <option value="5">5 Seats</option>
                  <option value="7">7 Seats</option>
                  <option value="9">9 Seats</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Fuel Type
                </label>
                <select
                  value={carFormData.fuel}
                  onChange={(e) => setCarFormData(prev => ({...prev, fuel: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                >
                  <option value="Gasoline">Gasoline</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
			{/* Photo Upload Section */}
              <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Car Photos (Max 4)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoSelect}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                  Upload up to 4 photos. Accepted formats: JPG, PNG, WEBP
                </div>
              </div>

              {/* Photo Previews */}
              {photoPreviewUrls.length > 0 && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#374151' }}>
                    Photo Previews:
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
                    {photoPreviewUrls.map((url, index) => (
                      <div key={index} style={{ 
                        position: 'relative', 
                        border: '2px solid #d1d5db', 
                        borderRadius: '8px', 
                        overflow: 'hidden',
                        backgroundColor: '#f9fafb'
                      }}>
                        <img 
                          src={url} 
                          alt={`Preview ${index + 1}`} 
                          style={{ 
                            width: '100%', 
                            height: '150px', 
                            objectFit: 'cover',
                            display: 'block'
                          }} 
                        />
                        {photoFiles.length > 0 && (
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            style={{
                              position: 'absolute', 
                              top: '5px', 
                              right: '5px', 
                              backgroundColor: '#ef4444',
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '50%', 
                              width: '28px', 
                              height: '28px',
                              cursor: 'pointer', 
                              fontSize: '16px', 
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                            title="Remove photo"
                          >
                            ✕
                          </button>
                        )}
                        <div style={{ 
                          padding: '5px', 
                          fontSize: '11px', 
                          color: '#6b7280', 
                          textAlign: 'center',
                          backgroundColor: '#f3f4f6'
                        }}>
                          Photo {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <button
                onClick={editingCar ? handleUpdateCar : handleAddCar}
                style={{
                  backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
                  borderRadius: '5px', cursor: 'pointer', fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                {editingCar ? '✏️ Update Car' : '🚗 Add Car'}
              </button>
            </div>
          </div>
        )}
{/* Reservations View */}
{showReservations && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>📋 All Reservations ({getAllReservations().length})</h2>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => {
            setShowFreePeriods(!showFreePeriods);
            setShowReservations(false);
          }}
          style={{
            backgroundColor: '#059669', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          🗓️ Available Periods
        </button>
        <button
          onClick={() => setShowReservations(false)}
          style={{
            backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>

    {/* Alert Section for Upcoming Reservations - THIS IS THE NEW CODE */}
    {(() => {
      const now = new Date();
      const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
      const todayStr = localDate.toISOString().split('T')[0];
      
      const twoDaysDate = new Date(localDate);
      twoDaysDate.setDate(twoDaysDate.getDate() + 2);
      const twoDaysStr = twoDaysDate.toISOString().split('T')[0];
      
      const upcomingReservations = [];
      Object.values(bookings).forEach(carBookings => {
        carBookings.forEach(booking => {
          if (booking.start >= todayStr && booking.start <= twoDaysStr) {
            upcomingReservations.push(booking);
          }
        });
      });
      
      if (upcomingReservations.length > 0) {
        return (
          <div style={{ marginBottom: '20px' }}>
            <div style={{ backgroundColor: '#dbeafe', border: '1px solid #3b82f6', borderRadius: '8px', padding: '15px' }}>
              <h4 style={{ color: '#1e40af', margin: '0 0 10px 0' }}>
                🚨 UPCOMING RESERVATIONS - NEXT 2 DAYS ({upcomingReservations.length})
              </h4>
              {upcomingReservations.map(reservation => (
                <div key={reservation.id} style={{ fontSize: '14px', color: '#1e40af', marginBottom: '8px', padding: '8px', backgroundColor: '#f0f9ff', borderRadius: '4px' }}>
                  <strong>{reservation.carName}</strong> - {reservation.customer.name}
                  <br />
                  📅 {formatDate(reservation.start)} 
                  {reservation.customer.phone && ` • 📞 ${reservation.customer.phone}`}
                  {reservation.customer.arrivalTime && ` • ⏰ ${reservation.customer.arrivalTime}`}
                </div>
              ))}
            </div>
          </div>
        );
      }
      return null;
    })()}

    {getAllReservations().length === 0 ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>📋</div>
        <p>No reservations found. Start by booking a car!</p>
      </div>
    ) : (
	<div style={{ display: 'grid', gap: '15px' }}>
        {getAllReservations().map(reservation => {
          const isToday = reservation.daysUntilStart === 0;
          const isTomorrow = reservation.daysUntilStart === 1;
          const isUpcoming = reservation.isUpcoming;
          
          return (
            <div key={reservation.id} style={{
              border: isUpcoming ? '2px solid #f59e0b' : '1px solid #e5e7eb', 
              borderRadius: '8px', 
              padding: '15px',
              backgroundColor: isToday ? '#fef3c7' : isTomorrow ? '#fef7ff' : '#f9fafb'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                <div>
                  <strong style={{ color: '#1e3a8a' }}>{reservation.carName}</strong>
                  {isUpcoming && (
                    <div style={{ fontSize: '11px', color: '#d97706', fontWeight: 'bold', marginTop: '2px' }}>
                      {isToday ? '⚠️ TODAY' : isTomorrow ? '⚠️ TOMORROW' : '⚠️ SOON'}
                    </div>
                  )}
                </div>
                <div>
                  <strong>Customer:</strong> {reservation.customer.name}
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {reservation.customer.phone} • {reservation.customer.email}
                  </div>
                </div>
                <div>
                  <strong>Period:</strong> {formatDate(reservation.start)} - {formatDate(reservation.end)}
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>
                    {reservation.customer.arrivalTime} - {reservation.customer.departureTime}
                  </div>
                  {reservation.daysUntilStart >= 0 && (
                    <div style={{ fontSize: '11px', color: isUpcoming ? '#d97706' : '#6b7280', marginTop: '2px' }}>
                      {reservation.daysUntilStart === 0 ? 'Starting today' : 
                       reservation.daysUntilStart === 1 ? 'Starting tomorrow' : 
                       `Starting in ${reservation.daysUntilStart} days`}
                    </div>
                  )}
                </div>
                <div>
                  <strong style={{ color: '#059669' }}>Total: {reservation.total} DHS</strong>
                  {reservation.customer.remarks && (
                    <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                      Note: {reservation.customer.remarks}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {reservation.source !== 'client' && (
                    <>
                      <button
                        onClick={() => handleEditReservation(reservation)}
                        style={{
                          backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteReservation(reservation)}
                        style={{
                          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '5px 10px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </>
                  )}
                  {reservation.source === 'client' && (
                    <div style={{ fontSize: '11px', color: '#6b7280', fontStyle: 'italic' }}>
                      From Client Management
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
)}
        {/* Client Management */}
        {showClients && !showClientForm && (
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e3a8a' }}>
  👥 Client Management ({clients.length}) </h2>
              <div style={{ display: 'flex', gap: '10px' }}>
             <button
                  onClick={exportClientsToExcel}
                  style={{
                    backgroundColor: '#059669', color: 'white', border: 'none', padding: '10px 20px',
                    borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  📊 Export Clients
                </button>
                <button
                  onClick={() => setShowClientForm(true)}
                  style={{
                    backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
                    borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  ➕ Add Client
                </button>
                <button
                  onClick={() => setShowClients(false)}
                  style={{
                    backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
                    borderRadius: '5px', cursor: 'pointer'
                  }}
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Color Legend */}
            <div style={{ 
              display: 'flex', 
              gap: '20px', 
              marginBottom: '15px', 
              padding: '12px', 
              backgroundColor: '#f9fafb', 
              borderRadius: '8px',
              border: '1px solid #e5e7eb',
              flexWrap: 'wrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', backgroundColor: '#fee2e2', border: '2px solid #dc2626', borderRadius: '4px' }}></div>
                <span style={{ fontSize: '14px', color: '#374151', fontWeight: '500' }}>🚨 Returning Today (Red)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '20px', height: '20px', backgroundColor: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '4px' }}></div>
                <span style={{ fontSize: '14px', color: '#374151', fontWeight: '500' }}>⚠️ Returning Tomorrow (Yellow)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" checked disabled style={{ transform: 'scale(1.2)' }} />
                <span style={{ fontSize: '14px', color: '#374151', fontWeight: '500' }}>Check to dismiss alert</span>
              </div>
            </div>
{/* Search and Filter Section */}
    <div style={{ 
      backgroundColor: '#f9fafb', 
      padding: '20px', 
      borderRadius: '10px', 
      marginBottom: '20px',
      border: '1px solid #e5e7eb'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#1e3a8a', fontSize: '16px' }}>🔍 Search & Filter Clients</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
        {/* Search by Name */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            👤 Client Name
          </label>
          <input
            type="text"
            value={clientSearchTerm}
            onChange={(e) => setClientSearchTerm(e.target.value)}
            placeholder="Search by name..."
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          />
        </div>

        {/* Filter by Car */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            🚗 Car
          </label>
          <select
            value={clientCarFilter}
            onChange={(e) => setClientCarFilter(e.target.value)}
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          >
            <option value="">All Cars</option>
            {[...new Set(clients.map(c => c.car_name))].sort().map(carName => (
              <option key={carName} value={carName}>{carName}</option>
            ))}
          </select>
        </div>

        {/* Filter by Payment Status */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            💰 Payment
          </label>
          <select
            value={clientPaymentFilter}
            onChange={(e) => setClientPaymentFilter(e.target.value)}
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid Full</option>
            <option value="partial">Partial Payment</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        {/* Filter by Status */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            📊 Status
          </label>
          <select
            value={clientStatusFilter}
            onChange={(e) => setClientStatusFilter(e.target.value)}
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="overdue">Overdue Payment</option>
          </select>
        </div>

        {/* Filter by Date Range - Start */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            📅 From Date
          </label>
          <input
            type="date"
            value={clientDateFilter.start}
            onChange={(e) => setClientDateFilter(prev => ({...prev, start: e.target.value}))}
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          />
        </div>

        {/* Filter by Date Range - End */}
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '13px' }}>
            📅 To Date
          </label>
          <input
            type="date"
            value={clientDateFilter.end}
            onChange={(e) => setClientDateFilter(prev => ({...prev, end: e.target.value}))}
            style={{
              width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px'
            }}
          />
        </div>
      </div>

      {/* Clear Filters Button */}
      <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
        <button
          onClick={() => {
            setClientSearchTerm('');
            setClientCarFilter('');
            setClientPaymentFilter('all');
            setClientStatusFilter('all');
            setClientDateFilter({ start: '', end: '' });
          }}
          style={{
            backgroundColor: '#6b7280', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
          }}
        >
          🔄 Clear All Filters
        </button>
        
        {/* Show active filter count */}
        {(() => {
          const activeFilters = [
            clientSearchTerm,
            clientCarFilter,
            clientPaymentFilter !== 'all',
            clientStatusFilter !== 'all',
            clientDateFilter.start,
            clientDateFilter.end
          ].filter(Boolean).length;
          
          if (activeFilters > 0) {
            return (
              <span style={{ 
                padding: '8px 16px', 
                backgroundColor: '#dbeafe', 
                color: '#1e40af',
                borderRadius: '5px',
                fontSize: '13px',
                fontWeight: 'bold'
              }}>
                {activeFilters} filter{activeFilters > 1 ? 's' : ''} active
              </span>
            );
          }
          return null;
        })()}
      </div>
    </div>
            {(() => {
  // This will check if there are any clients after filtering
  const now = new Date();
  const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
  const todayStr = localDate.toISOString().split('T')[0];
  
  const tomorrowDate = new Date(localDate);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().split('T')[0];
  
  // Apply all filters
  let filteredClients = [...clients];

  if (clientSearchTerm) {
    filteredClients = filteredClients.filter(client =>
      client.client_name.toLowerCase().includes(clientSearchTerm.toLowerCase())
    );
  }

  if (clientCarFilter) {
    filteredClients = filteredClients.filter(client =>
      client.car_name === clientCarFilter
    );
  }

  if (clientPaymentFilter !== 'all') {
    filteredClients = filteredClients.filter(client => {
      if (clientPaymentFilter === 'paid') return client.full_payment;
      if (clientPaymentFilter === 'partial') return client.advance_payment > 0 && !client.full_payment;
      if (clientPaymentFilter === 'unpaid') return !client.advance_payment && !client.full_payment;
      return true;
    });
  }

  if (clientStatusFilter !== 'all') {
    filteredClients = filteredClients.filter(client => {
      const now = new Date();
      const start = new Date(client.start_date);
      const end = new Date(client.end_date);
      
      if (clientStatusFilter === 'pending') return now < start;
      if (clientStatusFilter === 'active') return now >= start && now <= end;
      if (clientStatusFilter === 'completed') return now > end && client.full_payment;
      if (clientStatusFilter === 'overdue') return now > end && !client.full_payment;
      return true;
    });
  }

  if (clientDateFilter.start || clientDateFilter.end) {
    filteredClients = filteredClients.filter(client => {
      const startMatch = !clientDateFilter.start || client.start_date >= clientDateFilter.start;
      const endMatch = !clientDateFilter.end || client.end_date <= clientDateFilter.end;
      return startMatch && endMatch;
    });
  }

  // Check if no results after filtering
  if (filteredClients.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>
          {clients.length === 0 ? '👥' : '🔍'}
        </div>
        {clients.length === 0 ? (
          <>
            <p>No clients found. Add your first client to get started!</p>
            <button
              onClick={() => setShowClientForm(true)}
              style={{
                backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px',
                borderRadius: '5px', cursor: 'pointer', marginTop: '10px'
              }}
            >
              Add First Client
            </button>
          </>
        ) : (
          <>
            <p>No clients match your filters.</p>
            <button
              onClick={() => {
                setClientSearchTerm('');
                setClientCarFilter('');
                setClientPaymentFilter('all');
                setClientStatusFilter('all');
                setClientDateFilter({ start: '', end: '' });
              }}
              style={{
                backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px',
                borderRadius: '5px', cursor: 'pointer', marginTop: '10px'
              }}
            >
              🔄 Clear Filters
            </button>
          </>
        )}
      </div>
    );
  }
  
  return (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
  <tr style={{ backgroundColor: '#f3f4f6' }}>
    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db', width: '60px' }}>Alert</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Client Name</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Phone</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Remarks</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Rental Period</th>
    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Amount</th>
    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Payment</th>
    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Status</th>
    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
  </tr>
</thead>
                  <tbody>
  {(() => {
    const now = new Date();
    const localDate = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
    const todayStr = localDate.toISOString().split('T')[0];
    
    const tomorrowDate = new Date(localDate);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrowStr = tomorrowDate.toISOString().split('T')[0];
    
    // STEP 1: FILTER clients first
    let filteredClients = [...clients];

    // Filter by search term (client name)
    if (clientSearchTerm) {
      filteredClients = filteredClients.filter(client =>
        client.client_name.toLowerCase().includes(clientSearchTerm.toLowerCase())
      );
    }

    // Filter by car
    if (clientCarFilter) {
      filteredClients = filteredClients.filter(client =>
        client.car_name === clientCarFilter
      );
    }

    // Filter by payment status
    if (clientPaymentFilter !== 'all') {
      filteredClients = filteredClients.filter(client => {
        if (clientPaymentFilter === 'paid') return client.full_payment;
        if (clientPaymentFilter === 'partial') return client.advance_payment > 0 && !client.full_payment;
        if (clientPaymentFilter === 'unpaid') return !client.advance_payment && !client.full_payment;
        return true;
      });
    }

    // Filter by rental status
    if (clientStatusFilter !== 'all') {
      filteredClients = filteredClients.filter(client => {
        const now = new Date();
        const start = new Date(client.start_date);
        const end = new Date(client.end_date);
        
        if (clientStatusFilter === 'pending') return now < start;
        if (clientStatusFilter === 'active') return now >= start && now <= end;
        if (clientStatusFilter === 'completed') return now > end && client.full_payment;
        if (clientStatusFilter === 'overdue') return now > end && !client.full_payment;
        return true;
      });
    }

    // Filter by date range
    if (clientDateFilter.start || clientDateFilter.end) {
      filteredClients = filteredClients.filter(client => {
        const startMatch = !clientDateFilter.start || client.start_date >= clientDateFilter.start;
        const endMatch = !clientDateFilter.end || client.end_date <= clientDateFilter.end;
        return startMatch && endMatch;
      });
    }

    // STEP 2: SORT the filtered clients
    const sortedClients = filteredClients.sort((a, b) => {
      const aCompleted = a.full_payment && dismissedAlerts[a.id] && a.end_date <= todayStr;
      const bCompleted = b.full_payment && dismissedAlerts[b.id] && b.end_date <= todayStr;
      
      // Completed goes to bottom
      if (aCompleted && !bCompleted) return 1;
      if (!aCompleted && bCompleted) return -1;
      
      // Within same group, sort by end_date (most recent first)
      return new Date(b.end_date) - new Date(a.end_date);
    });
    
    return sortedClients.map((client, index) => {
      const currentDate = new Date();
      const endDate = new Date(client.end_date);
      const startDate = new Date(client.start_date);
      
      // Check if returning today or tomorrow (using END_DATE)
      const isReturningToday = client.end_date === todayStr;
      const isReturningTomorrow = client.end_date === tomorrowStr;
      const isDismissed = dismissedAlerts[client.id];
      
      // Check if operation is fully completed
      const isFullyCompleted = client.full_payment && dismissedAlerts[client.id] && client.end_date <= todayStr;
      
      let status = '';
      let statusColor = '';
      if (currentDate < startDate) {
        status = 'PENDING';
        statusColor = '#f59e0b';
      } else if (currentDate >= startDate && currentDate <= endDate) {
        status = 'ACTIVE';
        statusColor = '#10b981';
      } else if (currentDate > endDate && client.full_payment) {
        status = 'COMPLETED';
        statusColor = '#6b7280';
      } else if (currentDate > endDate && !client.full_payment) {
        status = 'OVERDUE PAYMENT';
        statusColor = '#ef4444';
      }
      
      const paymentStatus = client.full_payment ? 'Paid Full' : 
                           client.advance_payment > 0 ? 'Partial' : 'Unpaid';
      const paymentColor = client.full_payment ? '#10b981' : 
                          client.advance_payment > 0 ? '#f59e0b' : '#ef4444';

      // Determine row background color based on status
      let rowBgColor = index % 2 === 0 ? '#ffffff' : '#f9fafb';
      
      if (isFullyCompleted) {
        // GREEN for fully completed operations
        rowBgColor = '#dcfce7';
      } else if (isReturningToday && !isDismissed) {
        // RED for returning today
        rowBgColor = '#fee2e2';
      } else if (isReturningTomorrow && !isDismissed) {
        // YELLOW for returning tomorrow
        rowBgColor = '#fef3c7';
      }
  return (
    <tr key={client.id} style={{ backgroundColor: rowBgColor, transition: 'background-color 0.3s ease' }}>
      {/* Alert Checkbox Column */}
      <td style={{ padding: '12px', border: '1px solid #d1d5db', textAlign: 'center', verticalAlign: 'middle' }}>
        {(isReturningToday || isReturningTomorrow) && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
            <input
              type="checkbox"
              checked={isDismissed || false}
              onChange={() => toggleAlertDismiss(client.id)}
              style={{ 
                transform: 'scale(1.3)', 
                cursor: 'pointer',
                accentColor: isReturningToday ? '#dc2626' : '#f59e0b'
              }}
              title={isDismissed ? "Click to show alert again" : "Click to dismiss alert"}
            />
            <span style={{ 
              fontSize: '10px', 
              color: isReturningToday ? '#dc2626' : '#d97706',
              fontWeight: 'bold',
              textDecoration: isDismissed ? 'line-through' : 'none'
            }}>
              {isReturningToday ? 'TODAY' : 'TOMORROW'}
            </span>
          </div>
        )}
      </td>
      
      {/* Client Name Column with Visual Indicator */}
      <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
        {client.client_name}
        {isReturningToday && !isDismissed && (
          <div style={{ 
            fontSize: '10px', 
            color: '#dc2626', 
            fontWeight: 'bold', 
            marginTop: '3px',
            animation: 'pulse 2s infinite'
          }}>
            🚨 RETURNING TODAY
          </div>
        )}
        {isReturningTomorrow && !isDismissed && (
          <div style={{ 
            fontSize: '10px', 
            color: '#d97706', 
            fontWeight: 'bold', 
            marginTop: '3px'
          }}>
            ⚠️ RETURNING TOMORROW
          </div>
        )}
      </td>
      
      {/* Phone Column */}
      <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
        {client.phone || 'N/A'}
      </td>
      
      {/* Car Column */}
      <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
        {client.car_name}
      </td>
      <td style={{ padding: '12px', border: '1px solid #d1d5db', fontSize: '12px', color: '#6b7280', maxWidth: '200px' }}>
  {client.remarks || 'N/A'}
</td>
      {/* Rental Period Column */}
      <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
        <div>{formatDateTime(client.start_date, client.start_time)}</div>
        <div style={{ fontSize: '12px', color: '#6b7280' }}>
          to {formatDateTime(client.end_date, client.end_time)}
        </div>
      </td>
      
      {/* Amount Column */}
      <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>
        <div style={{ fontWeight: 'bold' }}>{client.total_amount || 0} DHS</div>
        {client.advance_payment > 0 && (
          <div style={{ fontSize: '12px', color: '#6b7280' }}>
            Paid: {client.advance_payment} DHS
          </div>
        )}
      </td>
      
      {/* Payment Column */}
      <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
        <span style={{
          backgroundColor: paymentColor === '#10b981' ? '#dcfce7' : 
                         paymentColor === '#f59e0b' ? '#fef3c7' : '#fee2e2',
          color: paymentColor,
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {paymentStatus}
        </span>
      </td>
      
      {/* Status Column */}
      <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
        <span style={{
          backgroundColor: statusColor === '#10b981' ? '#dcfce7' : 
                         statusColor === '#f59e0b' ? '#fef3c7' : 
                         statusColor === '#6b7280' ? '#f3f4f6' : '#fee2e2',
          color: statusColor,
          padding: '4px 8px',
          borderRadius: '12px',
          fontSize: '11px',
          fontWeight: 'bold'
        }}>
          {status}
        </span>
      </td>
      
      {/* Actions Column */}
      <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
          <button
            onClick={() => handleEditClient(client)}
            style={{
              backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px',
              borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
            }}
          >
            ✏️ Edit
          </button>
	<button
  onClick={async () => {
    const invoiceNumber = await generateInvoiceNumber(); // 👈 Add 'await'
    await generateInvoicePDF(client, invoiceNumber);
  }}
  style={{
    backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '5px 10px',
    borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
  }}
>
  🧾 Facture
</button>
          <button
            onClick={() => handleDeleteClient(client)}
            style={{
              backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '5px 10px',
              borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
            }}
          >
            🗑️ Delete
          </button>
        </div>
				</td>
				</tr>
				);
				});
				})()}
				</tbody>
        </table>
      </div>
    );
  })()}
</div>
        )}

        {/* Client Form */}
        {showClientForm && (
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e3a8a' }}>
                {editingClient ? '✏️ Edit Client' : '👤 Add New Client'}
              </h2>
              <button
                onClick={() => {
                  setShowClientForm(false);
                  setEditingClient(null);
                  setClientFormData({
  clientName: '', phone: '', carName: '', plateNumber: '', startDate: '', startTime: '', endDate: '', endTime: '',
  totalAmount: 0, advancePayment: 0, fullPayment: false, remarks: ''
});
                }}
                style={{
                  backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
                  borderRadius: '5px', cursor: 'pointer'
                }}
              >
                ✕ Cancel
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Client Name *
                </label>
                <input
                  type="text"
                  value={clientFormData.clientName}
                  onChange={(e) => setClientFormData(prev => ({...prev, clientName: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="Enter client name"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={clientFormData.phone}
                  onChange={(e) => setClientFormData(prev => ({...prev, phone: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="+212600000000"
                />
              </div>
<div>
  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
    ICE (Société) - Optionnel
  </label>
  <input
    type="text"
    value={clientFormData.ice}
    onChange={(e) => setClientFormData(prev => ({...prev, ice: e.target.value}))}
    style={{
      width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
      fontSize: '14px'
    }}
    placeholder="ICE de la société (optionnel)"
  />
</div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Car *
                </label>
              <select
  value={clientFormData.carName}
  onChange={(e) => {
    const selectedCar = cars.find(car => car.name === e.target.value);
    setClientFormData(prev => ({
      ...prev, 
      carName: e.target.value,
      plateNumber: selectedCar ? selectedCar.plate_number : ''
    }));
  }}
  style={{
    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
    fontSize: '14px'
  }}
>
  <option value="">Select Car</option>
  {cars.map(car => (
    <option key={car.id} value={car.name}>{car.name} ({car.plate_number}) - {car.price} DHS/day</option>
  ))}
</select>
              </div>
{clientFormData.plateNumber && (
  <div>
    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
      Plate Number
    </label>
    <input
      type="text"
      value={clientFormData.plateNumber}
      readOnly
      style={{
        width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
        fontSize: '14px', backgroundColor: '#f9fafb', color: '#6b7280'
      }}
    />
  </div>
)}
             <div>
  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
    Start Date *
  </label>
  <input
    type="date"
    value={clientFormData.startDate}
    onChange={(e) => setClientFormData(prev => ({...prev, startDate: e.target.value}))}
    max={new Date().toISOString().split('T')[0]}
    style={{
      width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
      fontSize: '14px'
    }}
  />
</div>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Start Time
                </label>
                <input
                  type="time"
                  value={clientFormData.startTime}
                  onChange={(e) => setClientFormData(prev => ({...prev, startTime: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>

            <div>
  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
    End Date *
  </label>
  <input
    type="date"
    value={clientFormData.endDate}
    onChange={(e) => setClientFormData(prev => ({...prev, endDate: e.target.value}))}
    min={clientFormData.startDate || new Date().toISOString().split('T')[0]}

    style={{
      width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
      fontSize: '14px'
    }}
  />
</div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  End Time
                </label>
                <input
                  type="time"
                  value={clientFormData.endTime}
                  onChange={(e) => setClientFormData(prev => ({...prev, endTime: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Total Amount (DHS)
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="number"
                    value={clientFormData.totalAmount}
                    onChange={(e) => setClientFormData(prev => ({...prev, totalAmount: parseFloat(e.target.value) || 0}))}
                    style={{
                      flex: 1, padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                      fontSize: '14px'
                    }}
                    placeholder="0"
                  />
                  {calculateSuggestedTotal() > 0 && (
                    <button
                      type="button"
                      onClick={() => setClientFormData(prev => ({...prev, totalAmount: calculateSuggestedTotal()}))}
                      style={{
                        backgroundColor: '#10b981', color: 'white', border: 'none', padding: '5px 10px',
                        borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                      }}
                    >
                      Use {calculateSuggestedTotal()}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Advance Payment (DHS)
                </label>
                <input
                  type="number"
                  value={clientFormData.advancePayment}
                  onChange={(e) => setClientFormData(prev => ({...prev, advancePayment: parseFloat(e.target.value) || 0}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="0"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', gridColumn: '1 / -1' }}>
                <input
                  type="checkbox"
                  id="fullPayment"
                  checked={clientFormData.fullPayment}
                  onChange={(e) => setClientFormData(prev => ({...prev, fullPayment: e.target.checked}))}
                  style={{ transform: 'scale(1.2)' }}
                />
                <label htmlFor="fullPayment" style={{ fontWeight: 'bold', color: '#374151' }}>
                  Payment Complete
                </label>
                {clientFormData.totalAmount > 0 && clientFormData.advancePayment > 0 && (
                  <span style={{ 
                    marginLeft: '20px', padding: '5px 10px', borderRadius: '15px',
                    backgroundColor: clientFormData.fullPayment ? '#dcfce7' : '#fef3c7',
                    color: clientFormData.fullPayment ? '#166534' : '#92400e',
                    fontSize: '12px', fontWeight: 'bold'
                  }}>
                    Remaining: {clientFormData.totalAmount - clientFormData.advancePayment} DHS
                  </span>
                )}
              </div>
            </div>
<div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Remarks / Notes
                </label>
                <textarea
                  value={clientFormData.remarks}
                  onChange={(e) => setClientFormData(prev => ({...prev, remarks: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px', height: '80px', resize: 'vertical'
                  }}
                  placeholder="Additional notes or remarks about this client..."
                />
              </div>
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <button
                onClick={handleClientSubmit}
                disabled={loading}
                style={{
                  backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
                  borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
                  fontWeight: 'bold', opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? '⏳ Saving...' : editingClient ? '✏️ Update Client' : '👤 Add Client'}
              </button>
            </div>
          </div>
        )}

   {/* Statistics View */}
{showStats && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>
        📊 Business Analytics Dashboard
      </h2>
      <button
        onClick={() => setShowStats(false)}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Close
      </button>
    </div>

    {/* NEW: Car and Year Selection Filter */}
    <div style={{ marginBottom: '20px', padding: '20px', backgroundColor: '#f3f4f6', borderRadius: '8px', border: '2px solid #3b82f6' }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#1e3a8a' }}>🎯 Select Car & Year for Detailed Analysis</h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
            🚗 Select Car:
          </label>
          <select
            value={selectedAnalyticsCar}
            onChange={(e) => setSelectedAnalyticsCar(e.target.value)}
            style={{
              width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px', fontWeight: 'bold'
            }}
          >
            <option value="all">All Cars (Fleet Overview)</option>
            {cars.map(car => (
              <option key={car.id} value={car.id}>{car.name}</option>
            ))}
          </select>
        </div>

        <div style={{ flex: '1', minWidth: '250px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
            📅 Select Year:
          </label>
          <select
            value={selectedAnalyticsYear}
            onChange={(e) => setSelectedAnalyticsYear(e.target.value)}
            style={{
              width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px', fontWeight: 'bold'
            }}
          >
            <option value="all">All Years</option>
            {(() => {
              const years = new Set();
              [...getAllReservations(), ...clients].forEach(item => {
                const year = new Date(item.start_date || item.start).getFullYear();
                years.add(year);
              });
              charges.forEach(charge => {
                years.add(new Date(charge.date).getFullYear());
              });
              return Array.from(years).sort((a, b) => b - a).map(year => (
                <option key={year} value={year}>{year}</option>
              ));
            })()}
          </select>
        </div>
      </div>
      
      {selectedAnalyticsCar !== 'all' && (
        <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#dbeafe', borderRadius: '5px' }}>
          <span style={{ color: '#1e40af', fontWeight: 'bold' }}>
            📊 Showing detailed analysis for: {cars.find(c => c.id == selectedAnalyticsCar)?.name}
            {selectedAnalyticsYear !== 'all' ? ` (Year ${selectedAnalyticsYear})` : ' (All Years)'}
          </span>
        </div>
      )}
    </div>

    {(() => {
      // Calculate comprehensive statistics
      const currentDate = new Date();
      
      // Filter function based on selected year
      const filterByYear = (date) => {
        if (selectedAnalyticsYear === 'all') return true;
        return new Date(date).getFullYear() === parseInt(selectedAnalyticsYear);
      };

      // Calculate stats for each car
      const carStats = {};
      
      cars.forEach(car => {
        carStats[car.id] = {
          carName: car.name,
          totalRevenue: 0,
          totalExpenses: 0,
          netEarnings: 0,
          rentalDays: 0,
          bookingCount: 0,
          yearlyBreakdown: {}
        };
      });

      // Process clients (completed rentals only)
      clients.forEach(client => {
        const car = cars.find(c => c.name === client.car_name);
        if (!car) return;
        
        const endDate = new Date(client.end_date);
        const startDate = new Date(client.start_date);
        
        // Only count completed rentals
        if (currentDate <= endDate) return;
        if (!filterByYear(client.start_date)) return;
        
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        const revenue = client.total_amount || (days * car.price);
        const year = startDate.getFullYear();
        
        carStats[car.id].totalRevenue += revenue;
        carStats[car.id].rentalDays += days;
        carStats[car.id].bookingCount += 1;
        
        if (!carStats[car.id].yearlyBreakdown[year]) {
          carStats[car.id].yearlyBreakdown[year] = {
            revenue: 0,
            expenses: 0,
            earnings: 0,
            days: 0
          };
        }
        carStats[car.id].yearlyBreakdown[year].revenue += revenue;
        carStats[car.id].yearlyBreakdown[year].days += days;
      });

      // Process expenses
      charges.forEach(charge => {
        if (!filterByYear(charge.date)) return;
        
        const year = new Date(charge.date).getFullYear();
        
        if (charge.car_id) {
          if (carStats[charge.car_id]) {
            carStats[charge.car_id].totalExpenses += charge.amount || 0;
            
            if (!carStats[charge.car_id].yearlyBreakdown[year]) {
              carStats[charge.car_id].yearlyBreakdown[year] = {
                revenue: 0,
                expenses: 0,
                earnings: 0,
                days: 0
              };
            }
            carStats[charge.car_id].yearlyBreakdown[year].expenses += charge.amount || 0;
          }
        }
      });

      // Calculate net earnings
      Object.keys(carStats).forEach(carId => {
        carStats[carId].netEarnings = carStats[carId].totalRevenue - carStats[carId].totalExpenses;
        
        Object.keys(carStats[carId].yearlyBreakdown).forEach(year => {
          const yearData = carStats[carId].yearlyBreakdown[year];
          yearData.earnings = yearData.revenue - yearData.expenses;
        });
      });

      // Filter to selected car or all cars
      const displayStats = selectedAnalyticsCar === 'all' 
        ? Object.values(carStats)
        : [carStats[selectedAnalyticsCar]].filter(Boolean);

      // Sort by net earnings (highest first)
      const sortedStats = displayStats.sort((a, b) => b.netEarnings - a.netEarnings);

      // Calculate totals
      const totalRevenue = sortedStats.reduce((sum, car) => sum + car.totalRevenue, 0);
      const totalExpenses = sortedStats.reduce((sum, car) => sum + car.totalExpenses, 0);
      const totalEarnings = totalRevenue - totalExpenses;

      return (
        <div style={{ display: 'grid', gap: '30px' }}>
          
          {/* Key Metrics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            <div style={{ backgroundColor: '#dcfce7', padding: '20px', borderRadius: '10px', textAlign: 'center', border: '2px solid #10b981' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#059669' }}>
                {totalRevenue.toLocaleString()} DHS
              </div>
              <div style={{ color: '#065f46', fontSize: '14px' }}>Total Revenue</div>
            </div>
            
            <div style={{ backgroundColor: '#fee2e2', padding: '20px', borderRadius: '10px', textAlign: 'center', border: '2px solid #ef4444' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#dc2626' }}>
                {totalExpenses.toLocaleString()} DHS
              </div>
              <div style={{ color: '#991b1b', fontSize: '14px' }}>Total Expenses</div>
            </div>
            
            <div style={{ 
              backgroundColor: totalEarnings >= 0 ? '#dbeafe' : '#fee2e2', 
              padding: '20px', borderRadius: '10px', textAlign: 'center', 
              border: totalEarnings >= 0 ? '2px solid #3b82f6' : '2px solid #ef4444' 
            }}>
              <div style={{ 
                fontSize: '28px', fontWeight: 'bold', 
                color: totalEarnings >= 0 ? '#2563eb' : '#dc2626' 
              }}>
                {totalEarnings.toLocaleString()} DHS
              </div>
              <div style={{ 
                color: totalEarnings >= 0 ? '#1d4ed8' : '#991b1b', 
                fontSize: '14px' 
              }}>
                Net Earnings {totalEarnings >= 0 ? '✅' : '⚠️'}
              </div>
            </div>
            
            {selectedAnalyticsCar === 'all' && (
              <div style={{ backgroundColor: '#f3e8ff', padding: '20px', borderRadius: '10px', textAlign: 'center', border: '2px solid #8b5cf6' }}>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#7c3aed' }}>
                  {sortedStats.filter(c => c.netEarnings > 0).length}/{sortedStats.length}
                </div>
                <div style={{ color: '#5b21b6', fontSize: '14px' }}>Profitable Cars</div>
              </div>
            )}
          </div>

          {/* Individual Car Earnings Table */}
          <div>
            <h3 style={{ color: '#1e3a8a', marginBottom: '15px' }}>
              {selectedAnalyticsCar === 'all' ? '🏆 Car Earnings Ranking' : '💰 Detailed Earnings Breakdown'}
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f3f4f6' }}>
                    {selectedAnalyticsCar === 'all' && (
                      <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Rank</th>
                    )}
                    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car Name</th>
                    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Revenue</th>
                    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Expenses</th>
                    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Net Earnings</th>
                    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Rental Days</th>
                    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Bookings</th>
                    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Earnings/Day</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedStats.map((car, index) => {
                    const earningsPerDay = car.rentalDays > 0 ? (car.netEarnings / car.rentalDays) : 0;
                    const profitMargin = car.totalRevenue > 0 ? ((car.netEarnings / car.totalRevenue) * 100) : 0;
                    
                    return (
                      <tr key={index} style={{ 
                        backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb',
                        borderLeft: car.netEarnings >= 0 ? '4px solid #10b981' : '4px solid #ef4444'
                      }}>
                        {selectedAnalyticsCar === 'all' && (
                          <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold', fontSize: '18px', textAlign: 'center' }}>
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                          </td>
                        )}
                        <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                          {car.carName}
                          <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '3px' }}>
                            Margin: {profitMargin.toFixed(1)}%
                          </div>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#059669', fontWeight: 'bold' }}>
                          {car.totalRevenue.toLocaleString()} DHS
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#dc2626', fontWeight: 'bold' }}>
                          {car.totalExpenses.toLocaleString()} DHS
                        </td>
                        <td style={{ 
                          padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', 
                          fontWeight: 'bold', fontSize: '16px',
                          color: car.netEarnings >= 0 ? '#059669' : '#dc2626'
                        }}>
                          {car.netEarnings.toLocaleString()} DHS
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                          {car.rentalDays}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                          {car.bookingCount}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#3b82f6', fontWeight: 'bold' }}>
                          {earningsPerDay.toFixed(0)} DHS
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Yearly Breakdown for Selected Car */}
          {selectedAnalyticsCar !== 'all' && sortedStats[0]?.yearlyBreakdown && Object.keys(sortedStats[0].yearlyBreakdown).length > 0 && (
            <div>
              <h3 style={{ color: '#1e3a8a', marginBottom: '15px' }}>
                📅 Year-by-Year Breakdown for {sortedStats[0].carName}
              </h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={Object.keys(sortedStats[0].yearlyBreakdown).sort().map(year => ({
                  year,
                  revenue: sortedStats[0].yearlyBreakdown[year].revenue,
                  expenses: sortedStats[0].yearlyBreakdown[year].expenses,
                  earnings: sortedStats[0].yearlyBreakdown[year].earnings,
                  days: sortedStats[0].yearlyBreakdown[year].days
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [
                    `${value.toLocaleString()} ${name === 'days' ? 'days' : 'DHS'}`,
                    name === 'revenue' ? 'Revenue' : name === 'expenses' ? 'Expenses' : name === 'earnings' ? 'Net Earnings' : 'Rental Days'
                  ]} />
                  <Legend />
                  <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                  <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  <Bar dataKey="earnings" fill="#3b82f6" name="Net Earnings" />
                </BarChart>
              </ResponsiveContainer>
              
              {/* Yearly Details Table */}
              <div style={{ marginTop: '20px', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f3f4f6' }}>
                      <th style={{ padding: '10px', textAlign: 'left', border: '1px solid #d1d5db' }}>Year</th>
                      <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db' }}>Revenue</th>
                      <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db' }}>Expenses</th>
                      <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db' }}>Net Earnings</th>
                      <th style={{ padding: '10px', textAlign: 'center', border: '1px solid #d1d5db' }}>Days Rented</th>
                      <th style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db' }}>Avg/Day</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(sortedStats[0].yearlyBreakdown).sort((a, b) => b - a).map((year, idx) => {
                      const yearData = sortedStats[0].yearlyBreakdown[year];
                      const avgPerDay = yearData.days > 0 ? (yearData.earnings / yearData.days) : 0;
                      
                      return (
                        <tr key={year} style={{ backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                          <td style={{ padding: '10px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>{year}</td>
                          <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db', color: '#059669' }}>
                            {yearData.revenue.toLocaleString()} DHS
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db', color: '#dc2626' }}>
                            {yearData.expenses.toLocaleString()} DHS
                          </td>
                          <td style={{ 
                            padding: '10px', textAlign: 'right', border: '1px solid #d1d5db', 
                            fontWeight: 'bold', color: yearData.earnings >= 0 ? '#059669' : '#dc2626' 
                          }}>
                            {yearData.earnings.toLocaleString()} DHS
                          </td>
                          <td style={{ padding: '10px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                            {yearData.days}
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right', border: '1px solid #d1d5db', color: '#3b82f6' }}>
                            {avgPerDay.toFixed(0)} DHS
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Top Performer Highlight */}
          {selectedAnalyticsCar === 'all' && sortedStats.length > 0 && sortedStats[0].netEarnings > 0 && (
            <div style={{ backgroundColor: '#fef3c7', padding: '20px', borderRadius: '10px', border: '2px solid #f59e0b' }}>
              <h3 style={{ color: '#92400e', marginBottom: '15px' }}>🏆 Top Earning Car</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div>
                  <div style={{ fontSize: '14px', color: '#92400e', fontWeight: 'bold' }}>Car Name</div>
                  <div style={{ fontSize: '20px', color: '#78350f', fontWeight: 'bold' }}>{sortedStats[0].carName}</div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#92400e', fontWeight: 'bold' }}>Net Earnings</div>
                  <div style={{ fontSize: '20px', color: '#059669', fontWeight: 'bold' }}>{sortedStats[0].netEarnings.toLocaleString()} DHS</div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#92400e', fontWeight: 'bold' }}>Earnings Per Day</div>
                  <div style={{ fontSize: '20px', color: '#3b82f6', fontWeight: 'bold' }}>
                    {(sortedStats[0].netEarnings / sortedStats[0].rentalDays).toFixed(0)} DHS
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#92400e', fontWeight: 'bold' }}>Total Days Rented</div>
                  <div style={{ fontSize: '20px', color: '#7c3aed', fontWeight: 'bold' }}>{sortedStats[0].rentalDays} days</div>
                </div>
              </div>
            </div>
          )}

          {/* Business Insights */}
          <div style={{ backgroundColor: '#f0f9ff', padding: '20px', borderRadius: '10px', border: '1px solid #0ea5e9' }}>
            <h3 style={{ color: '#0369a1', marginBottom: '15px' }}>💡 Key Insights</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              {selectedAnalyticsCar === 'all' ? (
                <>
                  {sortedStats.filter(c => c.netEarnings < 0).length > 0 && (
                    <div style={{ padding: '12px', backgroundColor: '#fee2e2', borderRadius: '6px' }}>
                      <strong style={{ color: '#dc2626' }}>⚠️ Loss Alert: </strong>
                      <span style={{ color: '#991b1b' }}>
                        {sortedStats.filter(c => c.netEarnings < 0).length} car(s) are operating at a loss. 
                        Review expenses and pricing for: {sortedStats.filter(c => c.netEarnings < 0).map(c => c.carName).join(', ')}
                      </span>
                    </div>
                  )}
                  
                  <div style={{ padding: '12px', backgroundColor: '#dcfce7', borderRadius: '6px' }}>
                    <strong style={{ color: '#059669' }}>💰 Average Earnings: </strong>
                    <span style={{ color: '#065f46' }}>
                      {(totalEarnings / sortedStats.length).toLocaleString()} DHS per car
                    </span>
                  </div>
                  
                  {sortedStats.length > 1 && (
                    <div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '6px' }}>
                      <strong style={{ color: '#d97706' }}>📊 Performance Gap: </strong>
                      <span style={{ color: '#92400e' }}>
                        Top performer ({sortedStats[0].carName}) earns {((sortedStats[0].netEarnings / sortedStats[sortedStats.length - 1].netEarnings) * 100).toFixed(0)}% more than lowest performer
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {sortedStats[0] && (
                    <>
                      <div style={{ padding: '12px', backgroundColor: sortedStats[0].netEarnings >= 0 ? '#dcfce7' : '#fee2e2', borderRadius: '6px' }}>
                        <strong style={{ color: sortedStats[0].netEarnings >= 0 ? '#059669' : '#dc2626' }}>
                          {sortedStats[0].netEarnings >= 0 ? '✅ Profitable' : '⚠️ Operating at Loss'}
                        </strong>
                        <span style={{ color: sortedStats[0].netEarnings >= 0 ? '#065f46' : '#991b1b', display: 'block', marginTop: '5px' }}>
                          This car has {sortedStats[0].netEarnings >= 0 ? 'earned' : 'lost'} {Math.abs(sortedStats[0].netEarnings).toLocaleString()} DHS
                          {selectedAnalyticsYear !== 'all' ? ` in ${selectedAnalyticsYear}` : ' overall'}
                        </span>
                      </div>
                      
                      {sortedStats[0].rentalDays > 0 && (
                        <div style={{ padding: '12px', backgroundColor: '#e0e7ff', borderRadius: '6px' }}>
                          <strong style={{ color: '#3730a3' }}>📈 Daily Performance: </strong>
                          <span style={{ color: '#312e81' }}>
                            Earning {(sortedStats[0].netEarnings / sortedStats[0].rentalDays).toFixed(0)} DHS per rental day
                          </span>
                        </div>
                      )}
                      
                      {sortedStats[0].totalRevenue > 0 && (
                        <div style={{ padding: '12px', backgroundColor: '#fef3c7', borderRadius: '6px' }}>
                          <strong style={{ color: '#d97706' }}>💵 Profit Margin: </strong>
                          <span style={{ color: '#92400e' }}>
                            {((sortedStats[0].netEarnings / sortedStats[0].totalRevenue) * 100).toFixed(1)}% profit margin
                            {sortedStats[0].netEarnings < 0 && ' (negative - reducing expenses recommended)'}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      );
    })()}
  </div>
)}
       {/* Charges View */}
{showCharges && !showChargeForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>💰 Charges & Expenses ({charges.length})</h2>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setShowChargeForm(true)}
          style={{
            backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          ➕ Add Charge
        </button>
        <button
          onClick={() => setShowCharges(false)}
          style={{
            backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>

    {charges.length === 0 ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>💰</div>
        <p>No charges found. Add your first expense to get started!</p>
        <button
          onClick={() => setShowChargeForm(true)}
          style={{
            backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', marginTop: '10px'
          }}
        >
          Add First Charge
        </button>
      </div>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Description</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Category</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car</th>
			  <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Remarks</th>
              <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Amount</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Remarks</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {charges.map((charge, index) => (
              <tr key={charge.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                  {formatDate(charge.date)}
                </td>
                <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                  {charge.description}
                </td>
                <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                  <span style={{
                    backgroundColor: charge.category === 'maintenance' ? '#fef3c7' : 
                                    charge.category === 'fuel' ? '#dbeafe' : 
                                    charge.category === 'insurance' ? '#fee2e2' : '#f3f4f6',
                    color: charge.category === 'maintenance' ? '#92400e' : 
                           charge.category === 'fuel' ? '#1e40af' : 
                           charge.category === 'insurance' ? '#dc2626' : '#374151',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {charge.category.charAt(0).toUpperCase() + charge.category.slice(1)}
                  </span>
                </td>
                <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                  {charge.car_name || 'General'}
                </td>
                <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#dc2626', fontWeight: 'bold' }}>
                  {charge.amount} DHS
                </td>
                <td style={{ padding: '12px', border: '1px solid #d1d5db', fontSize: '12px', color: '#6b7280' }}>
                  {charge.remarks || 'N/A'}
                </td>
                <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                  <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                    <button
                      onClick={() => handleEditCharge(charge)}
                      style={{
                        backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px',
                        borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCharge(charge)}
                      style={{
                        backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '5px 10px',
                        borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Summary */}
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fee2e2', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#dc2626' }}>
              Total Expenses: {charges.reduce((sum, charge) => sum + (charge.amount || 0), 0)} DHS
            </span>
            <span style={{ fontSize: '14px', color: '#6b7280' }}>
              {charges.length} expense(s) recorded
            </span>
          </div>
        </div>
      </div>
    )}
  </div>
)}

{/* Charge Form */}
{showChargeForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>
        {editingCharge ? '✏️ Edit Charge' : '💰 Add New Charge'}
      </h2>
      <button
        onClick={() => {
          setShowChargeForm(false);
          setEditingCharge(null);
          setChargeFormData({
  description: '', date: '', amount: 0, carId: '', carName: '', plateNumber: '', remarks: '', category: 'maintenance'
});
        }}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Cancel
      </button>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Description *
        </label>
        <input
          type="text"
          value={chargeFormData.description}
          onChange={(e) => setChargeFormData(prev => ({...prev, description: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="e.g., Oil change, Car wash, Fuel"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Date *
        </label>
        <input
          type="date"
          value={chargeFormData.date}
          onChange={(e) => setChargeFormData(prev => ({...prev, date: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Amount (DHS) *
        </label>
        <input
          type="number"
          value={chargeFormData.amount}
          onChange={(e) => setChargeFormData(prev => ({...prev, amount: parseFloat(e.target.value) || 0}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="0"
          min="0"
          step="0.01"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Category *
        </label>
        <select
          value={chargeFormData.category}
          onChange={(e) => setChargeFormData(prev => ({...prev, category: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        >
          <option value="maintenance">Maintenance</option>
          <option value="fuel">Fuel</option>
          <option value="insurance">Insurance</option>
          <option value="cleaning">Cleaning</option>
          <option value="repairs">Repairs</option>
          <option value="other">Other</option>
        </select>
      </div>

     <div>
  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
    Car (Optional)
  </label>
  <select
    value={chargeFormData.carName}
    onChange={(e) => {
      const selectedCar = cars.find(car => car.name === e.target.value);
      setChargeFormData(prev => ({
        ...prev, 
        carName: e.target.value,
        carId: selectedCar ? selectedCar.id : '',
        plateNumber: selectedCar ? selectedCar.plate_number : ''
      }));
    }}
    style={{
      width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
      fontSize: '14px'
    }}
  >
    <option value="">General/All Cars</option>
    {cars.map(car => (
      <option key={car.id} value={car.name}>{car.name} ({car.plate_number})</option>
    ))}
  </select>
</div>

{chargeFormData.plateNumber && (
  <div>
    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
      Plate Number
    </label>
    <input
      type="text"
      value={chargeFormData.plateNumber}
      readOnly
      style={{
        width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
        fontSize: '14px', backgroundColor: '#f9fafb', color: '#6b7280'
      }}
    />
  </div>
)}
      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Remarks
        </label>
        <textarea
          value={chargeFormData.remarks}
          onChange={(e) => setChargeFormData(prev => ({...prev, remarks: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px', height: '60px', resize: 'vertical'
          }}
          placeholder="Additional notes about this expense..."
        />
      </div>
    </div>

    <div style={{ marginTop: '20px', textAlign: 'center' }}>
      <button
        onClick={handleChargeSubmit}
        disabled={loading}
        style={{
          backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
          borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
          fontWeight: 'bold', opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '⏳ Saving...' : editingCharge ? '✏️ Update Charge' : '💰 Add Charge'}
      </button>
    </div>
  </div>
)}
{/* Document Management */}
{showDocuments && !showDocumentForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>📄 Document Management ({documents.length})</h2>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setShowDocumentForm(true)}
          style={{
            backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          ➕ Add Document
        </button>
        <button
          onClick={() => setShowDocuments(false)}
          style={{
            backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>
{/* Alert Section for Expiring Documents */}
    {(() => {
      const today = new Date();
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(today.getDate() + 7);
      
      const criticalDocs = documents.filter(doc => {
        const endDate = new Date(doc.end_date);
        const daysUntil = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        return daysUntil >= 0 && daysUntil <= 2;
      });
      
      const warningDocs = documents.filter(doc => {
        const endDate = new Date(doc.end_date);
        const daysUntil = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
        return daysUntil >= 3 && daysUntil <= 7;
      });
      
      const expiredDocs = documents.filter(doc => {
        const endDate = new Date(doc.end_date);
        return endDate < today;
      });
      
      if (expiredDocs.length > 0 || criticalDocs.length > 0 || warningDocs.length > 0) {
        return (
          <div style={{ marginBottom: '20px' }}>
            {expiredDocs.length > 0 && (
              <div style={{ backgroundColor: '#fecaca', border: '2px solid #dc2626', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                <h4 style={{ color: '#991b1b', margin: '0 0 10px 0' }}>
                  🚨 EXPIRED DOCUMENTS ({expiredDocs.length})
                </h4>
                {expiredDocs.map(doc => (
                  <div key={doc.id} style={{ fontSize: '14px', color: '#991b1b', marginBottom: '5px' }}>
                    • {doc.car_name} - {doc.document_type} (Expired: {formatDate(doc.end_date)})
                  </div>
                ))}
              </div>
            )}
            
            {criticalDocs.length > 0 && (
              <div style={{ backgroundColor: '#fee2e2', border: '2px solid #ef4444', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                <h4 style={{ color: '#dc2626', margin: '0 0 10px 0' }}>
                  ⚠️ EXPIRING IN 0-2 DAYS ({criticalDocs.length})
                </h4>
                {criticalDocs.map(doc => (
                  <div key={doc.id} style={{ fontSize: '14px', color: '#dc2626', marginBottom: '5px' }}>
                    • {doc.car_name} - {doc.document_type} (Expires: {formatDate(doc.end_date)})
                  </div>
                ))}
              </div>
            )}
            
            {warningDocs.length > 0 && (
              <div style={{ backgroundColor: '#fef3c7', border: '2px solid #f59e0b', borderRadius: '8px', padding: '15px' }}>
                <h4 style={{ color: '#d97706', margin: '0 0 10px 0' }}>
                  ⚠️ EXPIRING IN 3-7 DAYS ({warningDocs.length})
                </h4>
                {warningDocs.map(doc => (
                  <div key={doc.id} style={{ fontSize: '14px', color: '#92400e', marginBottom: '5px' }}>
                    • {doc.car_name} - {doc.document_type} (Expires: {formatDate(doc.end_date)})
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
      return null;
    })()}
    {/* Alert Section for Expiring/Expired Documents */}
    {(() => {
      const expiring = getExpiringDocuments();
      const expired = getExpiredDocuments();
      
      if (expiring.length > 0 || expired.length > 0) {
        return (
          <div style={{ marginBottom: '20px' }}>
            {expired.length > 0 && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #ef4444', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                <h4 style={{ color: '#dc2626', margin: '0 0 10px 0' }}>🚨 EXPIRED DOCUMENTS ({expired.length})</h4>
                {expired.map(doc => (
                  <div key={doc.id} style={{ fontSize: '14px', color: '#991b1b', marginBottom: '5px' }}>
                    • {doc.car_name} - {doc.document_type} (Expired: {formatDate(doc.end_date)})
                  </div>
                ))}
              </div>
            )}
            
            {expiring.length > 0 && (
              <div style={{ backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '15px' }}>
                <h4 style={{ color: '#d97706', margin: '0 0 10px 0' }}>⚠️ EXPIRING SOON ({expiring.length})</h4>
                {expiring.map(doc => (
                  <div key={doc.id} style={{ fontSize: '14px', color: '#92400e', marginBottom: '5px' }}>
                    • {doc.car_name} - {doc.document_type} (Expires: {formatDate(doc.end_date)})
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
      return null;
    })()}

    {documents.length === 0 ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>📄</div>
        <p>No documents found. Add your first document to get started!</p>
        <button
          onClick={() => setShowDocumentForm(true)}
          style={{
            backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', marginTop: '10px'
          }}
        >
          Add First Document
        </button>
      </div>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Document Type</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Start Date</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>End Date</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Status</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>File</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {[...documents].sort((a, b) => a.car_name.localeCompare(b.car_name)).map((document, index) => {
              const statusInfo = getDocumentStatus(document.end_date);
              
              // Calculate row color based on expiration
              const today = new Date();
              const endDate = new Date(document.end_date);
              const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
              
              let bgColor = '#ffffff'; // Default
              
              if (daysUntilExpiry < 0) {
                bgColor = '#fecaca'; // Expired - Dark red
              } else if (daysUntilExpiry >= 0 && daysUntilExpiry <= 2) {
                bgColor = '#fee2e2'; // 0-2 days - RED
              } else if (daysUntilExpiry >= 3 && daysUntilExpiry <= 7) {
                bgColor = '#fef3c7'; // 3-7 days - YELLOW
              } else if (index % 2 === 0) {
                bgColor = '#ffffff';
              } else {
                bgColor = '#f9fafb';
              }
              
              return (
                <tr key={document.id} style={{ backgroundColor: bgColor, transition: 'background-color 0.3s ease' }}>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                    {document.car_name}
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {document.document_type}
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {formatDate(document.start_date)}
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {formatDate(document.end_date)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                    <span style={{
                      backgroundColor: statusInfo.bgColor,
                      color: statusInfo.color,
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {statusInfo.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                    {document.file_name ? (
                      <span style={{ fontSize: '12px', color: '#059669' }}>✅ Uploaded</span>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>❌ No File</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                    <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleEditDocument(document)}
                        style={{
                          backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '4px 8px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '11px'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      {document.file_url && (
                        <button
                          onClick={() => downloadDocument(document)}
                          style={{
                            backgroundColor: '#059669', color: 'white', border: 'none', padding: '4px 8px',
                            borderRadius: '3px', cursor: 'pointer', fontSize: '11px'
                          }}
                        >
                          📥 Download
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteDocument(document)}
                        style={{
                          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '4px 8px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '11px'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}
{/* Document Form */}
{showDocumentForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>
        {editingDocument ? '✏️ Edit Document' : '📄 Add New Document'}
      </h2>
      <button
        onClick={() => {
          setShowDocumentForm(false);
          setEditingDocument(null);
          setDocumentFormData({
            carId: '', carName: '', documentType: '', startDate: '', endDate: '', file: null, fileName: ''
          });
        }}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Cancel
      </button>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Car *
        </label>
        <select
          value={documentFormData.carName}
          onChange={(e) => {
            const selectedCar = cars.find(car => car.name === e.target.value);
            setDocumentFormData(prev => ({
              ...prev,
              carName: e.target.value,
              carId: selectedCar ? selectedCar.id : ''
            }));
          }}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        >
          <option value="">Select Car</option>
          {cars.map(car => (
            <option key={car.id} value={car.name}>{car.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Document Type *
        </label>
        <select
          value={documentFormData.documentType}
          onChange={(e) => setDocumentFormData(prev => ({...prev, documentType: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        >
          <option value="">Select Document Type</option>
          <option value="Assurance">Assurance</option>
          <option value="La visite technique">La visite technique</option>
          <option value="Autorisation de circulation">Autorisation de circulation</option>
          <option value="La vignette">La vignette</option>
          <option value="La carte grise">La carte grise</option>
        </select>
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Start Date *
        </label>
        <input
          type="date"
          value={documentFormData.startDate}
          onChange={(e) => setDocumentFormData(prev => ({...prev, startDate: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          End Date *
        </label>
        <input
          type="date"
          value={documentFormData.endDate}
          onChange={(e) => setDocumentFormData(prev => ({...prev, endDate: e.target.value}))}
          min={documentFormData.startDate}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Upload Document File
        </label>
        <input
          type="file"
          onChange={(e) => setDocumentFormData(prev => ({...prev, file: e.target.files[0]}))}
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
          Accepted formats: PDF, DOC, DOCX, JPG, JPEG, PNG
        </div>
      </div>
    </div>

    {/* Document Status Preview */}
    {documentFormData.endDate && (
      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#0369a1' }}>
            Document Status Preview:
          </span>
          <span style={{
            ...getDocumentStatus(documentFormData.endDate),
            backgroundColor: getDocumentStatus(documentFormData.endDate).bgColor,
            color: getDocumentStatus(documentFormData.endDate).color,
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold'
          }}>
            {getDocumentStatus(documentFormData.endDate).status}
          </span>
        </div>
      </div>
    )}

    <div style={{ marginTop: '20px', textAlign: 'center' }}>
      <button
        onClick={handleDocumentSubmit}
        disabled={loading}
        style={{
          backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
          borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
          fontWeight: 'bold', opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '⏳ Saving...' : editingDocument ? '✏️ Update Document' : '📄 Add Document'}
      </button>
    </div>
  </div>
)}
{/* Oil Changes Management */}
{showOilChanges && !showOilChangeForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>🔧 Oil Changes Management ({oilChanges.length})</h2>
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={() => setShowOilChangeForm(true)}
          style={{
            backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
          }}
        >
          ➕ Add Oil Change
        </button>
        <button
          onClick={() => setShowOilChanges(false)}
          style={{
            backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
            borderRadius: '5px', cursor: 'pointer'
          }}
        >
          ✕ Close
        </button>
      </div>
    </div>

    {/* Alert Section for Overdue Oil Changes */}
    {(() => {
      const overdue = getOverdueOilChanges();
      const upcoming = getUpcomingOilChanges();
      
      if (overdue.length > 0 || upcoming.length > 0) {
        return (
          <div style={{ marginBottom: '20px' }}>
            {overdue.length > 0 && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #ef4444', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                <h4 style={{ color: '#dc2626', margin: '0 0 10px 0' }}>🚨 OVERDUE OIL CHANGES ({overdue.length})</h4>
                {overdue.map(oil => (
                  <div key={oil.id} style={{ fontSize: '14px', color: '#991b1b', marginBottom: '5px' }}>
                    • {oil.car_name} - Last service: {formatDate(oil.date)} ({oil.current_km} km)
                  </div>
                ))}
              </div>
            )}
            
            {upcoming.length > 0 && (
              <div style={{ backgroundColor: '#fef3c7', border: '1px solid #f59e0b', borderRadius: '8px', padding: '15px' }}>
                <h4 style={{ color: '#d97706', margin: '0 0 10px 0' }}>⚠️ DUE FOR SERVICE SOON ({upcoming.length})</h4>
                {upcoming.map(oil => (
                  <div key={oil.id} style={{ fontSize: '14px', color: '#92400e', marginBottom: '5px' }}>
                    • {oil.car_name} - Check KM (Last: {oil.current_km} km on {formatDate(oil.date)})
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
      return null;
    })()}

    {oilChanges.length === 0 ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔧</div>
        <p>No oil changes recorded. Add your first oil change record!</p>
        <button
          onClick={() => setShowOilChangeForm(true)}
          style={{
            backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px',
            borderRadius: '5px', cursor: 'pointer', marginTop: '10px'
          }}
        >
          Add First Oil Change
        </button>
      </div>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Car</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Current KM</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Location</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Items Changed</th>
              <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Cost</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Status</th>
              <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {oilChanges.map((oilChange, index) => {
              const statusInfo = getOilChangeStatus(oilChange);
              return (
                <tr key={oilChange.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                    {oilChange.car_name}
                    {oilChange.plate_number && (
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>
                        ({oilChange.plate_number})
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {formatDate(oilChange.date)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                    {oilChange.current_km.toLocaleString()} km
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {oilChange.location || 'N/A'}
                  </td>
                  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
                    {oilChange.items_changed || 'N/A'}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#dc2626', fontWeight: 'bold' }}>
                    {oilChange.cost ? `${oilChange.cost} DHS` : 'N/A'}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                    <span style={{
                      backgroundColor: statusInfo.bgColor,
                      color: statusInfo.color,
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {statusInfo.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
                    <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
                      <button
                        onClick={() => handleEditOilChange(oilChange)}
                        style={{
                          backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '4px 8px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '11px'
                        }}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteOilChange(oilChange)}
                        style={{
                          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '4px 8px',
                          borderRadius: '3px', cursor: 'pointer', fontSize: '11px'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}
{/* Oil Change Form */}
{showOilChangeForm && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>
        {editingOilChange ? '✏️ Edit Oil Change' : '🔧 Add New Oil Change'}
      </h2>
      <button
        onClick={() => {
          setShowOilChangeForm(false);
          setEditingOilChange(null);
          setOilChangeFormData({
            carId: '', carName: '', plateNumber: '', date: '', location: '', 
            currentKm: 0, itemsChanged: '', cost: 0, nextServiceKm: 0, remarks: ''
          });
        }}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Cancel
      </button>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Car *
        </label>
        <select
          value={oilChangeFormData.carName}
          onChange={(e) => {
            const selectedCar = cars.find(car => car.name === e.target.value);
            setOilChangeFormData(prev => ({
              ...prev,
              carName: e.target.value,
              carId: selectedCar ? selectedCar.id : '',
              plateNumber: selectedCar ? selectedCar.plate_number : ''
            }));
          }}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        >
          <option value="">Select Car</option>
          {cars.map(car => (
            <option key={car.id} value={car.name}>{car.name} ({car.plate_number})</option>
          ))}
        </select>
      </div>

      {oilChangeFormData.plateNumber && (
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
            Plate Number
          </label>
          <input
            type="text"
            value={oilChangeFormData.plateNumber}
            readOnly
            style={{
              width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
              fontSize: '14px', backgroundColor: '#f9fafb', color: '#6b7280'
            }}
          />
        </div>
      )}

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Service Date *
        </label>
        <input
          type="date"
          value={oilChangeFormData.date}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, date: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Service Location
        </label>
        <input
          type="text"
          value={oilChangeFormData.location}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, location: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="e.g., Quick Change Station"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Current KM *
        </label>
        <input
          type="number"
          value={oilChangeFormData.currentKm}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, currentKm: parseInt(e.target.value) || 0}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="Current odometer reading"
          min="0"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Items Changed
        </label>
        <input
          type="text"
          value={oilChangeFormData.itemsChanged}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, itemsChanged: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="e.g., Oil, Filter, Air filter"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Service Cost (DHS)
        </label>
        <input
          type="number"
          value={oilChangeFormData.cost}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, cost: parseFloat(e.target.value) || 0}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="0"
          min="0"
          step="0.01"
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Next Service KM
        </label>
        <input
          type="number"
          value={oilChangeFormData.nextServiceKm}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, nextServiceKm: parseInt(e.target.value) || 0}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
          placeholder="Next service at KM"
          min="0"
        />
        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '3px' }}>
          {oilChangeFormData.currentKm > 0 && (
            `Suggested: ${oilChangeFormData.currentKm + 10000} KM (10,000 KM interval)`
          )}
        </div>
      </div>

      <div style={{ gridColumn: '1 / -1' }}>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Remarks
        </label>
        <textarea
          value={oilChangeFormData.remarks}
          onChange={(e) => setOilChangeFormData(prev => ({...prev, remarks: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px', height: '60px', resize: 'vertical'
          }}
          placeholder="Additional notes about the service..."
        />
      </div>
    </div>

    <div style={{ marginTop: '20px', textAlign: 'center' }}>
      <button
        onClick={handleOilChangeSubmit}
        disabled={loading}
        style={{
          backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
          borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
          fontWeight: 'bold', opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '⏳ Saving...' : editingOilChange ? '✏️ Update Oil Change' : '🔧 Add Oil Change'}
      </button>
    </div>
  </div>
)}
{/* Invoice Edit Form */}
{showInvoiceEditForm && editingInvoice && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>
        ✏️ Modifier Facture N° {editingInvoice.invoice_number}
      </h2>
      <button
        onClick={() => {
          setShowInvoiceEditForm(false);
          setEditingInvoice(null);
          setShowInvoices(true);
        }}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Annuler
      </button>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          N° Facture
        </label>
        <input
          type="text"
          value={invoiceEditFormData.invoice_number}
          disabled
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px', backgroundColor: '#f3f4f6', color: '#6b7280'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Nom du Client
        </label>
        <input
          type="text"
          value={invoiceEditFormData.client_name}
          onChange={(e) => setInvoiceEditFormData(prev => ({...prev, client_name: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Téléphone
        </label>
        <input
          type="tel"
          value={invoiceEditFormData.client_phone}
          onChange={(e) => setInvoiceEditFormData(prev => ({...prev, client_phone: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Véhicule
        </label>
        <input
          type="text"
          value={invoiceEditFormData.car_name}
          onChange={(e) => setInvoiceEditFormData(prev => ({...prev, car_name: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Immatriculation
        </label>
        <input
          type="text"
          value={invoiceEditFormData.plate_number}
          onChange={(e) => setInvoiceEditFormData(prev => ({...prev, plate_number: e.target.value}))}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Date Début
        </label>
        <input
          type="date"
          value={invoiceEditFormData.start_date}
          onChange={(e) => {
            const newStartDate = e.target.value;
            const rentalDays = Math.ceil((new Date(invoiceEditFormData.end_date) - new Date(newStartDate)) / (1000 * 60 * 60 * 24));
            setInvoiceEditFormData(prev => ({
              ...prev, 
              start_date: newStartDate,
              rental_days: rentalDays,
              subtotal: (rentalDays * prev.price_per_day) / 1.20,
              tva_amount: (rentalDays * prev.price_per_day) - ((rentalDays * prev.price_per_day) / 1.20),
              total_amount: rentalDays * prev.price_per_day
            }));
          }}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Date Fin
        </label>
        <input
          type="date"
          value={invoiceEditFormData.end_date}
          onChange={(e) => {
            const newEndDate = e.target.value;
            const rentalDays = Math.ceil((new Date(newEndDate) - new Date(invoiceEditFormData.start_date)) / (1000 * 60 * 60 * 24));
            setInvoiceEditFormData(prev => ({
              ...prev, 
              end_date: newEndDate,
              rental_days: rentalDays,
              subtotal: (rentalDays * prev.price_per_day) / 1.20,
              tva_amount: (rentalDays * prev.price_per_day) - ((rentalDays * prev.price_per_day) / 1.20),
              total_amount: rentalDays * prev.price_per_day
            }));
          }}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Jours de Location
        </label>
        <input
          type="number"
          value={invoiceEditFormData.rental_days}
          disabled
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px', backgroundColor: '#f3f4f6', color: '#6b7280'
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
          Prix/Jour (DHS)
        </label>
        <input
          type="number"
          value={invoiceEditFormData.price_per_day}
          onChange={(e) => {
            const newPricePerDay = parseFloat(e.target.value) || 0;
            const totalWithTVA = invoiceEditFormData.rental_days * newPricePerDay;
            const subtotal = totalWithTVA / 1.20;
            const tvaAmount = totalWithTVA - subtotal;
            
            setInvoiceEditFormData(prev => ({
              ...prev, 
              price_per_day: newPricePerDay,
              subtotal: subtotal,
              tva_amount: tvaAmount,
              total_amount: totalWithTVA
            }));
          }}
          style={{
            width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
            fontSize: '14px'
          }}
        />
      </div>

      <div style={{ gridColumn: '1 / -1', backgroundColor: '#f0f9ff', padding: '15px', borderRadius: '8px', border: '1px solid #0ea5e9' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#0369a1' }}>
              Sous-total HT
            </label>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#374151' }}>
              {invoiceEditFormData.subtotal.toFixed(2)} DHS
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#d97706' }}>
              TVA (20%)
            </label>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#d97706' }}>
              {invoiceEditFormData.tva_amount.toFixed(2)} DHS
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#059669' }}>
              Total TTC
            </label>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#059669' }}>
              {invoiceEditFormData.total_amount.toFixed(2)} DHS
            </div>
          </div>
        </div>
      </div>
    </div>

    <div style={{ marginTop: '20px', textAlign: 'center', display: 'flex', gap: '10px', justifyContent: 'center' }}>
      <button
        onClick={async () => {
          const updated = await updateInvoice(editingInvoice.id, {
            client_name: invoiceEditFormData.client_name,
            client_phone: invoiceEditFormData.client_phone,
            car_name: invoiceEditFormData.car_name,
            plate_number: invoiceEditFormData.plate_number,
            start_date: invoiceEditFormData.start_date,
            end_date: invoiceEditFormData.end_date,
            rental_days: invoiceEditFormData.rental_days,
            price_per_day: invoiceEditFormData.price_per_day,
            subtotal: invoiceEditFormData.subtotal,
            tva_amount: invoiceEditFormData.tva_amount,
            total_amount: invoiceEditFormData.total_amount
          });
          
          if (updated) {
            alert('✅ Facture mise à jour avec succès!');
            await loadInvoices();
            setShowInvoiceEditForm(false);
            setEditingInvoice(null);
            setShowInvoices(true);
          }
        }}
        disabled={loading}
        style={{
          backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 30px',
          borderRadius: '5px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
          fontWeight: 'bold', opacity: loading ? 0.7 : 1
        }}
      >
        {loading ? '⏳ Mise à jour...' : '✅ Enregistrer les modifications'}
      </button>
      
      <button
        onClick={() => {
          setShowInvoiceEditForm(false);
          setEditingInvoice(null);
          setShowInvoices(true);
        }}
        style={{
          backgroundColor: '#6b7280', color: 'white', border: 'none', padding: '12px 30px',
          borderRadius: '5px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold'
        }}
      >
        Annuler
      </button>
    </div>
  </div>
)}
{/* Invoice History */}
{showInvoices && (
  <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
      <h2 style={{ margin: 0, color: '#1e3a8a' }}>🧾 Historique des Factures ({invoices.length})</h2>
      <button
        onClick={() => setShowInvoices(false)}
        style={{
          backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
          borderRadius: '5px', cursor: 'pointer'
        }}
      >
        ✕ Close
      </button>
    </div>

    {invoices.length === 0 ? (
      <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
        <div style={{ fontSize: '48px', marginBottom: '10px' }}>🧾</div>
        <p>Aucune facture trouvée.</p>
      </div>
    ) : (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
          <thead>
  <tr style={{ backgroundColor: '#f3f4f6' }}>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>N° Facture</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Date</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Client</th>
    <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #d1d5db' }}>Véhicule</th>
    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Jours</th>
    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Sous-total HT</th>
    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>TVA (20%)</th>
    <th style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>Total TTC</th>
    <th style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>Actions</th>
  </tr>
</thead>
          <tbody>
  {(() => {
    // Remove duplicates by invoice_number
    const uniqueInvoices = [];
    const seen = new Set();
    
    invoices.forEach(invoice => {
      if (!seen.has(invoice.invoice_number)) {
        seen.add(invoice.invoice_number);
        uniqueInvoices.push(invoice);
      }
    });
    
    return uniqueInvoices.map((invoice, index) => (
      <tr key={invoice.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9fafb' }}>
  <td style={{ padding: '12px', border: '1px solid #d1d5db', fontWeight: 'bold', color: '#8b5cf6' }}>
    {invoice.invoice_number}
  </td>
  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
    {new Date(invoice.created_at).toLocaleDateString('fr-FR')}
  </td>
  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
    {invoice.client_name}
    {invoice.client_phone && (
      <div style={{ fontSize: '12px', color: '#6b7280' }}>
        📞 {invoice.client_phone}
      </div>
    )}
  </td>
  <td style={{ padding: '12px', border: '1px solid #d1d5db' }}>
    {invoice.car_name}
  </td>
  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db' }}>
    {invoice.rental_days}
  </td>
  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#6b7280' }}>
    {invoice.subtotal?.toFixed(2) || '0.00'} DHS
  </td>
  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', color: '#d97706' }}>
    {invoice.tva_amount?.toFixed(2) || '0.00'} DHS
  </td>
  <td style={{ padding: '12px', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 'bold', color: '#059669' }}>
    {invoice.total_amount?.toFixed(2) || '0.00'} DHS
  </td>
  <td style={{ padding: '12px', textAlign: 'center', border: '1px solid #d1d5db' }}>
          <div style={{ display: 'flex', gap: '5px', justifyContent: 'center' }}>
            <button
  onClick={() => {
    setInvoiceEditFormData({
      invoice_number: invoice.invoice_number,
      client_name: invoice.client_name,
      client_phone: invoice.client_phone || '',
      car_name: invoice.car_name,
      plate_number: invoice.plate_number || '',
      start_date: invoice.start_date,
      end_date: invoice.end_date,
      rental_days: invoice.rental_days,
      price_per_day: invoice.price_per_day,
      subtotal: invoice.subtotal,
      tva_amount: invoice.tva_amount,
      total_amount: invoice.total_amount
    });
    setEditingInvoice(invoice);
    setShowInvoiceEditForm(true);
    setShowInvoices(false);
  }}
  style={{
    backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px',
    borderRadius: '3px', cursor: 'pointer', fontSize: '12px', marginRight: '5px'
  }}
>
  ✏️ Modifier
</button>
			<button
  onClick={() => {
    reprintInvoiceFromData(invoice);
  }}
  style={{
    backgroundColor: '#8b5cf6', color: 'white', border: 'none', padding: '5px 10px',
    borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
  }}
>
  🖨️ Réimprimer
</button>
            <button
              onClick={async () => {
                if (window.confirm('Supprimer cette facture?')) {
                  const { error } = await supabase
                    .from('invoices')
                    .delete()
                    .eq('id', invoice.id);
                  
                  if (!error) {
                    alert('Facture supprimée!');
                    await loadInvoices();
                  }
                }
              }}
              style={{
                backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '5px 10px',
                borderRadius: '3px', cursor: 'pointer', fontSize: '12px'
              }}
            >
              🗑️ Supprimer
            </button>
          </div>
        </td>
      </tr>
    ));
  })()}
</tbody>
        </table>
      </div>
    )}
  </div>
)}
{/* Car Grid - Main View */}
{!showBookingForm && !showReservations && !showClients && !showClientForm && !showFreePeriods && !showStats && !showCharges && !showChargeForm && !showCarManagement && !showCarForm && !showDocuments && !showDocumentForm && !showOilChanges && !showOilChangeForm && !showInvoices && !showInvoiceEditForm && (          <>
            {/* Filter Section */}
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 15px 0', color: '#1e3a8a' }}>🔍 Filter Available Cars</h3>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'end', flexWrap: 'wrap' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={filterDates.start}
                    onChange={(e) => setFilterDates(prev => ({...prev, start: e.target.value}))}
                    style={{
                      padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '14px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={filterDates.end}
                    onChange={(e) => setFilterDates(prev => ({...prev, end: e.target.value}))}
                    style={{
                      padding: '8px', border: '1px solid #d1d5db', borderRadius: '5px', fontSize: '14px'
                    }}
                  />
                </div>
                <button
                  onClick={handleShowAvailable}
                  style={{
                    backgroundColor: '#10b981', color: 'white', border: 'none', padding: '10px 20px',
                    borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
                  }}
                >
                  🔍 Show Available Only
                </button>
                {showAvailableOnly && (
                  <button
                    onClick={clearFilter}
                    style={{
                      backgroundColor: '#6b7280', color: 'white', border: 'none', padding: '10px 20px',
                      borderRadius: '5px', cursor: 'pointer', fontSize: '14px'
                    }}
                  >
                    ✕ Clear Filter
                  </button>
                )}
              </div>
              {showAvailableOnly && (
                <div style={{ 
                  marginTop: '10px', padding: '10px', backgroundColor: '#dcfce7', 
                  borderRadius: '5px', color: '#166534', fontSize: '14px' 
                }}>
                  ✅ Showing {getFilteredCars().length} available cars for {formatDate(filterDates.start)} - {formatDate(filterDates.end)}
                </div>
              )}
            </div>

            {/* Cars Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
              gap: '20px' 
            }}>
              {getFilteredCars().map(car => (
                <div key={car.id} style={{
                  backgroundColor: 'white', borderRadius: '15px', padding: '20px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', border: '1px solid #e5e7eb',
                  transition: 'transform 0.2s, box-shadow 0.2s'
                }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                }}>
                  <div style={{ 
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                    marginBottom: '15px'
                  }}>
                    <h3 style={{ 
                      margin: 0, color: '#1e3a8a', fontSize: '16px', fontWeight: 'bold',
                      lineHeight: '1.2', flex: 1
                    }}>
                      {car.name}
                    </h3>
{(() => {
  const today = new Date().toISOString().split('T')[0];
  
  // Check if car is currently rented
  const isCurrentlyRented = clients.some(client => {
    if (client.car_name === car.name) {
      return today >= client.start_date && today <= client.end_date;
    }
    return false;
  }) || (bookings[car.id] && bookings[car.id].some(booking => {
    return today >= booking.start && today <= booking.end;
  }));
  
  if (isCurrentlyRented) {
    return (
      <div style={{
        backgroundColor: '#fee2e2', color: '#dc2626', padding: '4px 8px',
        borderRadius: '12px', fontSize: '11px', fontWeight: 'bold',
        marginBottom: '10px', textAlign: 'center'
      }}>
        CURRENTLY RENTED
      </div>
    );
  }
  return null;
})()}
                   {showAvailableOnly && (
                      <div style={{
                        backgroundColor: isCarAvailable(car.id, filterDates.start, filterDates.end) ? '#dcfce7' : '#fee2e2',
                        color: isCarAvailable(car.id, filterDates.start, filterDates.end) ? '#166534' : '#dc2626',
                        padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold',
                        marginLeft: '10px'
                      }}>
                        {isCarAvailable(car.id, filterDates.start, filterDates.end) ? 'Available' : 'Booked'}
                      </div>
                    )}
                  </div>
                  
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ color: '#6b7280', fontSize: '14px' }}>💺 {car.seats} seats</span>
                      <span style={{ color: '#6b7280', fontSize: '14px' }}>⛽ {car.fuel}</span>
                    </div>
                    <div style={{ 
                      fontSize: '24px', fontWeight: 'bold', color: '#059669',
                      textAlign: 'center', marginBottom: '10px'
                    }}>
                      {car.price} DHS/day
                    </div>
                  </div>

                  {/* Current bookings for this car */}
                  {bookings[car.id] && bookings[car.id].length > 0 && (
                    <div style={{ marginBottom: '15px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#ef4444', marginBottom: '5px' }}>
                        📅 Current Bookings:
                      </div>
                      {bookings[car.id].slice(0, 2).map((booking, index) => (
                        <div key={index} style={{ 
                          fontSize: '11px', color: '#6b7280', marginBottom: '3px',
                          padding: '3px 6px', backgroundColor: '#fef3c7', borderRadius: '3px'
                        }}>
                          {formatDate(booking.start)} - {formatDate(booking.end)}
                        </div>
                      ))}
                      {bookings[car.id].length > 2 && (
                        <div style={{ fontSize: '10px', color: '#6b7280', fontStyle: 'italic' }}>
                          +{bookings[car.id].length - 2} more booking(s)
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setSelectedCar(car);
                      setShowBookingForm(true);
                    }}
                    style={{
                      width: '100%', backgroundColor: '#1e3a8a', color: 'white', border: 'none',
                      padding: '12px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px',
                      fontWeight: 'bold', transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#1e40af'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#1e3a8a'}
                  >
                    📅 Book This Car
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
{/* Booking Form */}
        {showBookingForm && selectedCar && (
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#1e3a8a' }}>
                {editingReservation ? '✏️ Edit Reservation' : '📅 Book'} {selectedCar.name}
              </h2>
              <button
                onClick={() => {
                  setShowBookingForm(false);
                  setSelectedCar(null);
                  setEditingReservation(null);
                  setSelectedDates({ start: '', end: '' });
                  setCustomerInfo({ name: '', email: '', phone: '', arrivalTime: '', departureTime: '', remarks: '' });
                }}
                style={{
                  backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '8px 16px',
                  borderRadius: '5px', cursor: 'pointer'
                }}
              >
                ✕ Cancel
              </button>
            </div>
{/* Car Selection - Only show when editing */}
            {editingReservation && (
              <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #0ea5e9' }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#0369a1' }}>
                  🚗 Change Car (Current: {selectedCar.name})
                </label>
                <select
                  value={selectedCar.id}
                  onChange={(e) => {
                    const newCarId = parseInt(e.target.value);
                    const newCar = cars.find(c => c.id === newCarId);
                    
                    if (!newCar) return;
                    
                    // Check if the new car is available for these dates
                    const isAvailable = !checkDateConflict(
                      selectedDates.start, 
                      selectedDates.end, 
                      newCarId, 
                      editingReservation.id
                    );
                    
                    if (!isAvailable) {
                      alert(`❌ ${newCar.name} is not available for the period ${formatDate(selectedDates.start)} to ${formatDate(selectedDates.end)}.\n\nPlease choose:\n• A different car\n• Different dates`);
                      return;
                    }
                    
                    // Car is available - change it
                    setSelectedCar(newCar);
                    setCustomPrice(newCar.price); // Reset to new car's default price
                    alert(`✅ Car changed to ${newCar.name}`);
                  }}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #0ea5e9', borderRadius: '5px',
                    fontSize: '14px', fontWeight: 'bold', backgroundColor: 'white'
                  }}
                >
                  {cars.map(car => {
                    // Check if this car is available for the selected dates
                    const isAvailable = car.id === selectedCar.id || !checkDateConflict(
                      selectedDates.start, 
                      selectedDates.end, 
                      car.id, 
                      editingReservation.id
                    );
                    
                    return (
                      <option key={car.id} value={car.id} disabled={!isAvailable}>
                        {car.name} - {car.price} DHS/day {!isAvailable ? '(Not Available ❌)' : car.id === selectedCar.id ? '(Current)' : '(Available ✅)'}
                      </option>
                    );
                  })}
                </select>
                <div style={{ fontSize: '12px', color: '#0369a1', marginTop: '8px' }}>
                  💡 Only cars available for your selected dates are shown. Unavailable cars are disabled.
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Start Date *
                </label>
                <input
                  type="date"
                  value={selectedDates.start}
                  onChange={(e) => setSelectedDates(prev => ({...prev, start: e.target.value}))}
                  min={new Date().toISOString().split('T')[0]}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  End Date *
                </label>
                <input
                  type="date"
                  value={selectedDates.end}
                  onChange={(e) => setSelectedDates(prev => ({...prev, end: e.target.value}))}
                  min={selectedDates.start || new Date().toISOString().split('T')[0]}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, name: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, email: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="customer@example.com"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, phone: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                  placeholder="+212600000000"
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Arrival Time
                </label>
                <input
                  type="time"
                  value={customerInfo.arrivalTime}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, arrivalTime: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Departure Time
                </label>
                <input
                  type="time"
                  value={customerInfo.departureTime}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, departureTime: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Remarks
                </label>
                <textarea
                  value={customerInfo.remarks}
                  onChange={(e) => setCustomerInfo(prev => ({...prev, remarks: e.target.value}))}
                  style={{
                    width: '100%', padding: '10px', border: '1px solid #d1d5db', borderRadius: '5px',
                    fontSize: '14px', height: '60px', resize: 'vertical'
                  }}
                  placeholder="Special requests, pickup location, etc."
                />
              </div>
            </div>

            {/* Total calculation */}
            {selectedDates.start && selectedDates.end && (
              <div style={{ 
                backgroundColor: '#f0f9ff', padding: '15px', borderRadius: '8px', marginBottom: '20px',
                border: '1px solid #0ea5e9'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#0369a1' }}>
                    Total Amount: {calculateTotal()} DHS
                  </span>
                  <span style={{ fontSize: '14px', color: '#6b7280' }}>
                    {Math.ceil((new Date(selectedDates.end) - new Date(selectedDates.start)) / (1000 * 60 * 60 * 24)) || 1} day(s) × {selectedCar.price} DHS
                  </span>
                </div>
              </div>
            )}

            {selectedDates.start && selectedDates.end && (() => {
  const hasConflict = checkDateConflict(selectedDates.start, selectedDates.end, selectedCar.id, editingReservation ? editingReservation.id : null);
  
  if (hasConflict) {
    // Find what's causing the conflict
    const bookingConflict = bookings[selectedCar.id] && bookings[selectedCar.id].some(booking => {
      if (editingReservation && booking.id === editingReservation.id) return false;
      return (selectedDates.start <= booking.end && selectedDates.end >= booking.start);
    });
    
    const clientConflict = clients.find(client => {
      if (client.car_name === selectedCar.name) {
        return (selectedDates.start <= client.end_date && selectedDates.end >= client.start_date);
      }
      return false;
    });
    
    return (
      <div style={{ 
        backgroundColor: '#fee2e2', padding: '15px', borderRadius: '8px', marginBottom: '20px',
        border: '1px solid #ef4444', color: '#dc2626'
      }}>
        Warning: These dates conflict with an existing {bookingConflict ? 'reservation' : 'client rental'}.
        {clientConflict && (
          <div style={{ marginTop: '5px', fontSize: '14px' }}>
            Conflicting client: {clientConflict.client_name} ({formatDate(clientConflict.start_date)} - {formatDate(clientConflict.end_date)})
          </div>
        )}
        Please choose different dates.
      </div>
    );
  }
  return null;
})()}

            <div style={{ textAlign: 'center' }}>
              <button
                onClick={handleBooking}
                disabled={loading || !selectedDates.start || !selectedDates.end || !customerInfo.name || 
                         checkDateConflict(selectedDates.start, selectedDates.end, selectedCar.id, editingReservation ? editingReservation.id : null)}
                style={{
                  backgroundColor: '#10b981', color: 'white', border: 'none', padding: '15px 30px',
                  borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '16px',
                  fontWeight: 'bold', opacity: loading || !selectedDates.start || !selectedDates.end || !customerInfo.name || 
                                      checkDateConflict(selectedDates.start, selectedDates.end, selectedCar.id, editingReservation ? editingReservation.id : null) ? 0.5 : 1
                }}
              >
                {loading ? '⏳ Processing...' : editingReservation ? '✏️ Update Reservation' : '✅ Confirm Booking'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RentalCarApp;