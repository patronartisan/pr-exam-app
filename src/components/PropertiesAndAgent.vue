<script setup>
import { reactive } from "vue";

const props = defineProps({
  selectedAgent: { type: Object, default: null },
});

const emit = defineEmits(["create-property"]);

const formState = reactive({
  createWorkspaceModalOpen: false,
  label: "",
  addressLine: "",
  city: "",
  state: "",
  postalCode: "",
});

const openCreateWorkspaceModal = () => {
  formState.label = "";
  formState.addressLine = "";
  formState.city = "";
  formState.state = "";
  formState.postalCode = "";
  formState.createWorkspaceModalOpen = true;
};

const closeCreateWorkspaceModal = () => {
  formState.createWorkspaceModalOpen = false;
};

const submitCreateProperty = () => {
  emit("create-property", {
    label: formState.label.trim(),
    addressLine: formState.addressLine.trim(),
    city: formState.city.trim(),
    state: formState.state.trim(),
    postalCode: formState.postalCode.trim(),
  });

  closeCreateWorkspaceModal();
};
</script>

<template>
  <section class="grid">
    <article class="card agent-workspace-card">
      <h2>Agent Workspace</h2>

      <div class="meta" v-if="props.selectedAgent">
        <p>
          <strong>Agent:</strong>
          {{ props.selectedAgent.firstName }} {{ props.selectedAgent.lastName }}
        </p>
        <p><strong>Email:</strong> {{ props.selectedAgent.email }}</p>
        <p>
          <strong>Phone:</strong>
          {{ props.selectedAgent.mobileNumber || "N/A" }}
        </p>
      </div>
    </article>
  </section>

  <section v-if="props.selectedAgent" class="grid">
    <article class="card">
      <div class="card-header-row">
        <h2>Properties</h2>
        <button type="button" @click="openCreateWorkspaceModal">
          Add Poperty
        </button>
      </div>
      <div class="table-wrap">
        <table class="workspace-table">
          <thead>
            <tr>
              <th>Label</th>
              <th>Address</th>
              <th>Family</th>
              <th>Tenants</th>
              <th>Notes</th>
              <th>Reminders</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="props.selectedAgent.properties.length === 0">
              <td colspan="6">No properties available.</td>
            </tr>
            <tr
              v-for="property in props.selectedAgent.properties"
              v-else
              :key="property.id"
            >
              <td>{{ property.label }}</td>
              <td>
                {{ property.addressLine }}, {{ property.city }},
                {{ property.state }} {{ property.postalCode }}
              </td>
              <td>{{ property.family?.familyName || "Not assigned" }}</td>
              <td>{{ property.family?.tenants?.length || 0 }}</td>
              <td>{{ property.notes.length }}</td>
              <td>{{ property.reminders.length }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>

  <div
    v-if="formState.createWorkspaceModalOpen"
    class="modal-overlay"
    @click.self="closeCreateWorkspaceModal"
  >
    <div class="modal-card">
      <h3>Create Workspace</h3>
      <form class="stack" @submit.prevent="submitCreateProperty">
        <input v-model="formState.label" placeholder="Label" required />
        <input
          v-model="formState.addressLine"
          placeholder="Address line"
          required
        />
        <div class="row">
          <input v-model="formState.city" placeholder="City" required />
          <input v-model="formState.state" placeholder="State" required />
          <input
            v-model="formState.postalCode"
            placeholder="Postal code"
            required
          />
        </div>
        <div class="modal-actions">
          <button
            type="button"
            class="secondary"
            @click="closeCreateWorkspaceModal"
          >
            Cancel
          </button>
          <button type="submit">Create Workspace</button>
        </div>
      </form>
    </div>
  </div>
</template>
