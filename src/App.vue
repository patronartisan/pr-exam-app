<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import FamilyAndTenants from "./components/FamilyAndTenants.vue";
import PropertiesAndAgent from "./components/PropertiesAndAgent.vue";

import { apiClient, authStore } from "./api/client";

const loading = ref(false);
const alertMessage = ref("");
const errorMessage = ref("");

const currentUser = ref(null);
const activePage = ref("operations");

const loginForm = reactive({
  email: "admin@pureagent.local",
  password: "Admin@12345",
});

const agents = ref([]);
const selectedAgentId = ref(null);
const selectedAgent = ref(null);
const familyPropertyId = ref(null);

const isAuthenticated = computed(() => Boolean(currentUser.value));

const resetMessages = () => {
  alertMessage.value = "";
  errorMessage.value = "";
};

const setSuccess = (message) => {
  alertMessage.value = message;
  errorMessage.value = "";
};

const setFailure = (error) => {
  alertMessage.value = "";
  errorMessage.value =
    error instanceof Error ? error.message : "Unexpected request failure";
};

const refreshAgents = async () => {
  agents.value = await apiClient.getAgents();
};

const refreshSelectedAgent = async () => {
  if (!selectedAgentId.value) {
    selectedAgent.value = null;
    return;
  }

  selectedAgent.value = await apiClient.getAgentDetails(selectedAgentId.value);

  const hasFamilyTarget = selectedAgent.value.properties.some(
    (property) => property.id === familyPropertyId.value,
  );
  if (!hasFamilyTarget) {
    familyPropertyId.value = selectedAgent.value.properties[0]?.id ?? null;
  }
};

const loadDashboard = async () => {
  if (!isAuthenticated.value) {
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await refreshAgents();

    if (!selectedAgentId.value && agents.value.length > 0) {
      const firstAgent = agents.value[0];
      if (firstAgent) {
        selectedAgentId.value = firstAgent.id;
      }
    }

    await refreshSelectedAgent();
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const login = async () => {
  loading.value = true;
  resetMessages();

  try {
    const result = await apiClient.login({
      email: loginForm.email.trim(),
      password: loginForm.password,
    });

    authStore.setToken(result.token);
    currentUser.value = result.user;

    setSuccess(`Welcome, ${result.user.fullName}.`);
    await loadDashboard();
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const logout = () => {
  authStore.clearToken();
  currentUser.value = null;
  selectedAgent.value = null;
  selectedAgentId.value = null;
  familyPropertyId.value = null;
  agents.value = [];
  setSuccess("Logged out.");
};

const createProperty = async (payload) => {
  if (!selectedAgentId.value) {
    setFailure(new Error("Select an agent before creating a property."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.createProperty({
      agentId: selectedAgentId.value,
      label: payload.label.trim(),
      addressLine: payload.addressLine.trim(),
      city: payload.city.trim(),
      state: payload.state.trim(),
      postalCode: payload.postalCode.trim(),
    });

    await refreshAgents();
    await refreshSelectedAgent();

    setSuccess("Property created successfully.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const assignFamily = async (payload) => {
  if (!payload.propertyId) {
    setFailure(new Error("Choose a property before assigning a family."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.assignFamily(payload.propertyId, {
      familyName: payload.familyName.trim(),
    });

    await refreshSelectedAgent();

    setSuccess("Family assigned to property.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const addTenant = async (payload) => {
  if (!payload.familyId) {
    setFailure(new Error("Assign a family before adding tenants."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.addTenant(payload.familyId, {
      // fullName: payload.fullName.trim(),
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: payload.email?.trim() || undefined,
      phone: payload.phone?.trim() || undefined,
      moveInDate: payload.moveInDate,
    });

    await refreshSelectedAgent();

    setSuccess("Tenant added successfully.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const removeFamilyInProperty = async (payload) => {
  if (!payload.propertyId || !payload.familyId) {
    setFailure(new Error("Property and family must be selected to remove family."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    console.log("Removing family from property with payload:", payload);
    await apiClient.removeFamilyInProperty(payload.propertyId, payload.familyId);
    console.log("Family removed from property, refreshing agent details...");
    await refreshSelectedAgent();
    setSuccess("Family removed from property successfully.");
  } catch (error) {
    console.error(error.message);
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const moveoutTenant = async (payload) => {
  console.log("Moving out tenant with payload:", payload);
  if (!payload.familyId) {
    setFailure(new Error("Assign a family before moving out tenants."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.moveoutTenant(payload.familyId, payload.tenantId);

    await refreshSelectedAgent();

    setSuccess("Tenant removed successfully.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const addNoteFromFamilyTenants = async (payload) => {
  if (!selectedAgentId.value) {
    setFailure(new Error("Select an agent before creating a note."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.addNote(payload.propertyId, {
      agentId: selectedAgentId.value,
      title: payload.title.trim(),
      category: payload.category.trim(),
      body: payload.body.trim(),
    });

    await refreshSelectedAgent();
    setSuccess("Note created successfully.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const addReminderFromFamilyTenants = async (payload) => {
  if (!selectedAgentId.value) {
    setFailure(new Error("Select an agent before creating a reminder."));
    return;
  }

  loading.value = true;
  resetMessages();

  try {
    await apiClient.addReminder(payload.propertyId, {
      agentId: selectedAgentId.value,
      title: payload.title.trim(),
      category: payload.category.trim(),
      description: payload.description.trim(),
      dueDate: payload.dueDate,
    });

    await refreshSelectedAgent();
    setSuccess("Reminder created successfully.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const updateReminderStatusFromFamilyTenants = async (payload) => {
  loading.value = true;
  resetMessages();

  try {
    await apiClient.updateReminderStatus(payload.reminderId, payload.status);
    await refreshSelectedAgent();
    setSuccess("Reminder status updated.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const updateNoteStatusFromFamilyTenants = async (payload) => {
  loading.value = true;
  resetMessages();

  try {
    await apiClient.updateNoteStatus(payload.noteId, payload.status);
    await refreshSelectedAgent();
    setSuccess("Note status updated.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const updateNoteFromFamilyTenants = async (payload) => {
  loading.value = true;
  resetMessages();

  try {
    await apiClient.updateNote(payload.noteId, {
      title: payload.title.trim(),
      category: payload.category.trim(),
      body: payload.body.trim(),
    });
    await refreshSelectedAgent();
    setSuccess("Note updated.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

const updateReminderFromFamilyTenants = async (payload) => {
  loading.value = true;
  resetMessages();

  try {
    await apiClient.updateReminder(payload.reminderId, {
      title: payload.title.trim(),
      category: payload.category.trim(),
      description: payload.description.trim(),
      dueDate: payload.dueDate,
    });
    await refreshSelectedAgent();
    setSuccess("Reminder updated.");
  } catch (error) {
    setFailure(error);
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  if (authStore.getToken()) {
    try {
      currentUser.value = await apiClient.me();
      await loadDashboard();
    } catch {
      authStore.clearToken();
      currentUser.value = null;
    }
  }
});
</script>

<template>
  <div class="portal-shell">
    <header class="hero">
      <p class="eyebrow">Portal</p>
      <h1>Property Rentals</h1>
      <p class="subtitle">
        Manage properties, families, tenants, notes, and reminders from one
        place.
      </p>

      <div class="status-row">
        <span class="chip" v-if="currentUser"
          >Signed in: {{ currentUser.email }}</span
        >
        <span class="chip" v-if="loading">Syncing...</span>
        <button v-if="currentUser" type="button" class="logout" @click="logout">
          Logout
        </button>
      </div>
    </header>

    <section class="alerts">
      <p v-if="alertMessage" class="success">{{ alertMessage }}</p>
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    </section>

    <section v-if="!isAuthenticated" class="grid two-up">
      <article class="card auth-card">
        <h2>Login</h2>
        <p class="subtitle">
          Use your private account credentials to access the portal.
        </p>
        <form class="stack" @submit.prevent="login">
          <input
            v-model="loginForm.email"
            placeholder="Email"
            type="email"
            required
          />
          <input
            v-model="loginForm.password"
            placeholder="Password"
            type="password"
            required
          />
          <button type="submit">Login</button>
        </form>
      </article>
    </section>

    <section v-if="isAuthenticated" class="page-nav">
      <button
        type="button"
        class="tab"
        :class="{ active: activePage === 'operations' }"
        @click="activePage = 'operations'"
      >
        Properties
      </button>
      <button
        type="button"
        class="tab"
        :class="{ active: activePage === 'family-tenants' }"
        @click="activePage = 'family-tenants'"
      >
        Family & Tenants
      </button>
    </section>

    <PropertiesAndAgent
      v-if="isAuthenticated && activePage === 'operations'"
      :selected-agent="selectedAgent"
      @create-property="createProperty"
    />

    <FamilyAndTenants
      v-if="isAuthenticated && activePage === 'family-tenants'"
      :properties="selectedAgent?.properties || []"
      :selected-property-id="familyPropertyId"
      @update:selected-property-id="familyPropertyId = $event"
      @assign-family="assignFamily"
      @remove:family-in-property="removeFamilyInProperty"
      @add-tenant="addTenant"
      @moveout-tenant="moveoutTenant"
      @add-note="addNoteFromFamilyTenants"
      @add-reminder="addReminderFromFamilyTenants"
      @update-reminder-status="updateReminderStatusFromFamilyTenants"
      @update-note-status="updateNoteStatusFromFamilyTenants"
      @update-note="updateNoteFromFamilyTenants"
      @update-reminder="updateReminderFromFamilyTenants"
    />
  </div>
</template>
