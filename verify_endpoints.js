/**
 * API Verification Script
 * This script runs a verification cycle against the running backend server.
 * Make sure the backend server is running on http://localhost:5000 before executing this script.
 * Run using: node verify_endpoints.js
 */

const BASE_URL = 'http://localhost:5000/api/tasks';
const HEALTH_URL = 'http://localhost:5000/health';

async function runTests() {
  console.log('🧪 Starting API Verification Tests...');
  let createdTaskId = null;

  try {
    // 1. Health check
    console.log('\n1. Verifying health check endpoint...');
    const healthRes = await fetch(HEALTH_URL);
    const healthData = await healthRes.json();
    if (healthRes.status === 200 && healthData.success) {
      console.log('✅ Health check passed!');
    } else {
      throw new Error(`Health check failed with status ${healthRes.status}`);
    }

    // 2. Fetch original statistics
    console.log('\n2. Fetching task statistics...');
    const statsRes = await fetch(`${BASE_URL}/stats`);
    const statsData = await statsRes.json();
    if (statsRes.status === 200 && statsData.success) {
      console.log(`✅ Current stats: Total: ${statsData.data.total}, Pending: ${statsData.data.pending}, In Progress: ${statsData.data.in_progress}, Completed: ${statsData.data.completed}`);
    } else {
      throw new Error(`Stats fetch failed: ${statsData.message}`);
    }

    // 3. Create a new task (POST)
    console.log('\n3. Creating a new task...');
    const taskPayload = {
      title: 'Verification Test Task',
      description: 'Automatically created by verify_endpoints.js script.',
      status: 'pending',
      assignedTo: 'Robot Tester'
    };
    const createRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskPayload)
    });
    const createData = await createRes.json();
    if (createRes.status === 201 && createData.success) {
      createdTaskId = createData.data.id;
      console.log(`✅ Task created successfully with ID: ${createdTaskId}`);
    } else {
      throw new Error(`Task creation failed (${createRes.status}): ${JSON.stringify(createData)}`);
    }

    // 4. Server-side validation check (POST with invalid title)
    console.log('\n4. Verifying server-side input validation...');
    const invalidPayload = {
      title: 'XY', // Too short (min 3)
      status: 'invalid_status' // Invalid status
    };
    const validationRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invalidPayload)
    });
    const validationData = await validationRes.json();
    if (validationRes.status === 400 && !validationData.success) {
      console.log('✅ Server-side validation rejected bad data correctly! Errors returned:');
      console.log(JSON.stringify(validationData.errors, null, 2));
    } else {
      throw new Error(`Validation check failed: server did not reject bad payload with 400. Status: ${validationRes.status}`);
    }

    // 5. Fetch all tasks (GET) and filter
    console.log('\n5. Fetching task list and searching for created task...');
    const listRes = await fetch(`${BASE_URL}?search=Verification`);
    const listData = await listRes.json();
    if (listRes.status === 200 && listData.success) {
      const found = listData.data.find(t => t.id === createdTaskId);
      if (found) {
        console.log(`✅ Found our task in searched list! Title: "${found.title}"`);
      } else {
        throw new Error('Created task was not found in filtered list.');
      }
    } else {
      throw new Error(`List fetch failed: ${listData.message}`);
    }

    // 6. Update task (PUT)
    console.log('\n6. Updating task status to in_progress...');
    const updatePayload = {
      title: 'Verification Test Task (Updated)',
      status: 'in_progress'
    };
    const updateRes = await fetch(`${BASE_URL}/${createdTaskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatePayload)
    });
    const updateData = await updateRes.json();
    if (updateRes.status === 200 && updateData.success) {
      console.log(`✅ Task updated successfully! New Title: "${updateData.data.title}", New Status: "${updateData.data.status}"`);
    } else {
      throw new Error(`Task update failed: ${updateData.message}`);
    }

    // 7. Delete task (DELETE)
    console.log('\n7. Deleting verification task...');
    const deleteRes = await fetch(`${BASE_URL}/${createdTaskId}`, {
      method: 'DELETE'
    });
    const deleteData = await deleteRes.json();
    if (deleteRes.status === 200 && deleteData.success) {
      console.log('✅ Task deleted successfully!');
    } else {
      throw new Error(`Task deletion failed: ${deleteData.message}`);
    }

    // 8. Confirm deletion
    console.log('\n8. Confirming deletion...');
    const checkRes = await fetch(`${BASE_URL}/${createdTaskId}`);
    if (checkRes.status === 404) {
      console.log('✅ Double-check: Task is no longer found (404 Not Found) as expected.');
    } else {
      throw new Error(`Double-check failed: Task query returned status ${checkRes.status} after delete.`);
    }

    console.log('\n🎉 ALL ENDPOINT VERIFICATION TESTS PASSED SUCCESSFULLY! 🎉');

  } catch (err) {
    console.error(`\n❌ Verification test failed: ${err.message}`);
    process.exit(1);
  }
}

runTests();
