/**
 * Script untuk membuat demo account secara otomatis
 * Jalankan dengan: node scripts/create-demo-account.js
 */

import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = 'https://cmqyoimyypnwwktdhuhm.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtcXlvaW15eXBud3drdGRodWhtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzcxNjMxOSwiZXhwIjoyMDY5MjkyMzE5fQ.6igqY7BhQrCgnE5z-LDuI4xOQrURfumPzqI6eYHl17k';

// Create Supabase client with service role key for admin operations
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const DEMO_USER = {
  email: 'demo@riceshop.com',
  password: 'demo123456',
  user_metadata: {
    name: 'Demo Cashier',
    role: 'cashier'
  }
};

async function createDemoAccount() {
  console.log('🚀 Creating demo account...');
  
  try {
    // Check if demo user already exists
    const { data: existingUsers, error: checkError } = await supabase.auth.admin.listUsers();
    
    if (checkError) {
      console.error('❌ Error checking existing users:', checkError.message);
      return;
    }

    const existingUser = existingUsers.users.find(user => user.email === DEMO_USER.email);
    
    if (existingUser) {
      console.log('ℹ️  Demo user already exists:', existingUser.email);
      console.log('✅ Demo account ready to use!');
      return;
    }

    // Create demo user
    const { data, error } = await supabase.auth.admin.createUser({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      user_metadata: DEMO_USER.user_metadata,
      email_confirm: true // Auto-confirm email
    });

    if (error) {
      console.error('❌ Error creating demo user:', error.message);
      return;
    }

    console.log('✅ Demo account created successfully!');
    console.log('📧 Email:', DEMO_USER.email);
    console.log('🔑 Password:', DEMO_USER.password);
    console.log('👤 User ID:', data.user.id);
    
    // Create some sample transactions for the demo
    await createSampleData(data.user.id);
    
  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
  }
}

async function createSampleData(userId) {
  console.log('📊 Creating sample transaction data...');
  
  try {
    // Get available products
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .limit(3);

    if (productsError || !products || products.length === 0) {
      console.log('⚠️  No products found, skipping sample transactions');
      return;
    }

    // Create sample transactions
    const sampleTransactions = [
      {
        transaction_id: 'DEMO001',
        total_amount: 30000,
        payment_method: 'cash',
        received_amount: 35000,
        change_amount: 5000,
        cashier_id: userId
      },
      {
        transaction_id: 'DEMO002', 
        total_amount: 150000,
        payment_method: 'transfer',
        cashier_id: userId
      },
      {
        transaction_id: 'DEMO003',
        total_amount: 18000,
        payment_method: 'qris',
        cashier_id: userId
      }
    ];

    for (let i = 0; i < sampleTransactions.length && i < products.length; i++) {
      const transaction = sampleTransactions[i];
      const product = products[i];
      
      // Insert transaction
      const { error: txnError } = await supabase
        .from('transactions')
        .insert(transaction);

      if (txnError) {
        console.error(`❌ Error creating transaction ${transaction.transaction_id}:`, txnError.message);
        continue;
      }

      // Insert transaction item
      const { error: itemError } = await supabase
        .from('transaction_items')
        .insert({
          transaction_id: transaction.transaction_id,
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: product.price,
          total_price: product.price
        });

      if (itemError) {
        console.error(`❌ Error creating transaction item:`, itemError.message);
      } else {
        console.log(`✅ Created sample transaction: ${transaction.transaction_id}`);
      }
    }

  } catch (err) {
    console.error('❌ Error creating sample data:', err.message);
  }
}

async function verifyDemoAccount() {
  console.log('🔍 Verifying demo account...');
  
  try {
    // Test login with demo credentials
    const { data, error } = await supabase.auth.signInWithPassword({
      email: DEMO_USER.email,
      password: DEMO_USER.password
    });

    if (error) {
      console.error('❌ Demo login failed:', error.message);
      return false;
    }

    console.log('✅ Demo login successful!');
    
    // Check transactions
    const { data: transactions, error: txnError } = await supabase
      .from('transactions')
      .select('transaction_id, total_amount, payment_method')
      .eq('cashier_id', data.user.id);

    if (txnError) {
      console.error('❌ Error fetching demo transactions:', txnError.message);
    } else {
      console.log(`📊 Found ${transactions.length} demo transactions`);
    }

    // Sign out
    await supabase.auth.signOut();
    
    return true;
  } catch (err) {
    console.error('❌ Verification error:', err.message);
    return false;
  }
}

// Main execution
async function main() {
  console.log('🏪 Rice Shop POS - Demo Account Setup');
  console.log('=====================================');
  
  await createDemoAccount();
  
  console.log('\n🧪 Testing demo account...');
  const isValid = await verifyDemoAccount();
  
  if (isValid) {
    console.log('\n🎉 Demo account setup complete!');
    console.log('\n📋 Login Information:');
    console.log(`   Email: ${DEMO_USER.email}`);
    console.log(`   Password: ${DEMO_USER.password}`);
    console.log('\n💡 You can now use the "Quick Demo Login" button in the app!');
  } else {
    console.log('\n❌ Demo account setup failed. Please check the errors above.');
  }
}

// Run the script
main().catch(console.error);