#!/usr/bin/env node

/**
 * n8n Workflow Verification Script
 *
 * This script validates the workflow JSON for common issues:
 * - Required fields present
 * - Node connections valid
 * - Credentials properly configured
 * - No deprecated node types
 */

const fs = require('fs');
const path = require('path');

const WORKFLOW_PATH = path.join(__dirname, 'workflow.json');
const SUBWORKFLOW_PATH = path.join(__dirname, 'sub-workflow.json');

const DEPRECATED_PACKAGES = [
  '@n8n/n8n-nodes-langchain',
  '@n8n/n8n-nodes-langchain@1',
  '@n8n-io/n8n-nodes-langchain@1'
];

const REQUIRED_FIELDS = [
  'name',
  'nodes',
  'connections',
  'active',
  'settings'
];

const NODE_REQUIRED_FIELDS = [
  'parameters',
  'type',
  'position',
  'id',
  'name'
];

function validateWorkflow(filePath) {
  console.log(`\n📋 Validating: ${path.basename(filePath)}\n`);

  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    return false;
  }

  let workflow;
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    workflow = JSON.parse(content);
  } catch (error) {
    console.log(`❌ JSON Parse Error: ${error.message}`);
    return false;
  }

  let valid = true;
  let warnings = [];

  // Check required fields
  console.log('🔍 Checking required fields...');
  for (const field of REQUIRED_FIELDS) {
    if (!workflow[field]) {
      console.log(`   ❌ Missing required field: ${field}`);
      valid = false;
    } else {
      console.log(`   ✅ ${field}`);
    }
  }

  // Check nodes
  console.log('\n🔍 Checking nodes...');
  if (!Array.isArray(workflow.nodes)) {
    console.log('   ❌ nodes is not an array');
    valid = false;
  } else {
    console.log(`   ✅ ${workflow.nodes.length} nodes found`);

    workflow.nodes.forEach((node, index) => {
      for (const field of NODE_REQUIRED_FIELDS) {
        if (!node[field]) {
          console.log(`   ❌ Node ${index} (${node.name || 'unnamed'}) missing: ${field}`);
          valid = false;
        }
      }

      // Check for deprecated packages
      if (node.type && typeof node.type === 'string') {
        for (const deprecated of DEPRECATED_PACKAGES) {
          if (node.type.startsWith(deprecated)) {
            console.log(`   ⚠️  Node "${node.name}" uses deprecated package: ${deprecated}`);
            warnings.push(`Node "${node.name}" uses deprecated package`);
          }
        }
      }

      // Check for placeholder credentials
      if (node.credentials) {
        for (const [credType, cred] of Object.entries(node.credentials)) {
          if (cred.id === 'YOUR_' + credType.toUpperCase() + '_ID') {
            console.log(`   ⚠️  Node "${node.name}" has placeholder credential`);
            warnings.push(`Node "${node.name}" has placeholder credentials`);
          }
        }
      }

      // Check for placeholder sheet IDs
      if (node.parameters?.documentId?.value) {
        const sheetId = node.parameters.documentId.value;
        if (sheetId.includes('YOUR_') || sheetId.includes('1uNFhLb6zObDuS6iwGzV6ECk9g3DEj7df0afqfJ3thIo')) {
          console.log(`   ⚠️  Node "${node.name}" has placeholder or original sheet ID`);
          warnings.push(`Node "${node.name}" has placeholder sheet ID`);
        }
      }
    });
  }

  // Check connections
  console.log('\n🔍 Checking connections...');
  if (!workflow.connections || typeof workflow.connections !== 'object') {
    console.log('   ❌ Invalid connections object');
    valid = false;
  } else {
    const nodeNames = new Set(workflow.nodes.map(n => n.name));
    let connectionErrors = 0;

    for (const [sourceNode, outputs] of Object.entries(workflow.connections)) {
      if (!nodeNames.has(sourceNode)) {
        console.log(`   ❌ Connection references unknown node: ${sourceNode}`);
        valid = false;
        connectionErrors++;
      }

      if (Array.isArray(outputs.main)) {
        for (const output of outputs.main) {
          if (Array.isArray(output)) {
            for (const conn of output) {
              if (!nodeNames.has(conn.node)) {
                console.log(`   ❌ Connection targets unknown node: ${conn.node}`);
                valid = false;
                connectionErrors++;
              }
            }
          }
        }
      }
    }

    if (connectionErrors === 0) {
      console.log(`   ✅ All connections valid`);
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  if (valid && warnings.length === 0) {
    console.log('✅ Workflow validation PASSED');
  } else if (valid && warnings.length > 0) {
    console.log('⚠️  Workflow validation PASSED with warnings');
    console.log('\nWarnings:');
    warnings.forEach(w => console.log(`   - ${w}`));
  } else {
    console.log('❌ Workflow validation FAILED');
  }
  console.log('='.repeat(50));

  return valid;
}

function checkDependencies() {
  console.log('\n📦 Checking n8n package compatibility...\n');

  const requiredPackages = [
    '@n8n-io/n8n-ai-langchain',
    'n8n-nodes-base'
  ];

  console.log('Required n8n packages:');
  requiredPackages.forEach(pkg => {
    console.log(`   - ${pkg}`);
  });

  console.log('\nNote: Install via n8n or npm as needed.');
}

function main() {
  console.log('🔬 n8n Workflow Verification Tool');
  console.log('='.repeat(50));

  const mainValid = validateWorkflow(WORKFLOW_PATH);
  const subValid = validateWorkflow(SUBWORKFLOW_PATH);

  checkDependencies();

  console.log('\n📊 Summary:');
  console.log(`   Main workflow: ${mainValid ? '✅ Valid' : '❌ Invalid'}`);
  console.log(`   Sub workflow: ${subValid ? '✅ Valid' : '❌ Invalid'}`);

  if (!mainValid || !subValid) {
    console.log('\n❌ Please fix the issues before deploying.');
    process.exit(1);
  }

  if (mainValid && subValid) {
    console.log('\n✅ All workflows validated successfully!');
    process.exit(0);
  }
}

main();
