<script setup>
import { computed, reactive, ref } from "vue";

const props = defineProps({
  properties: { type: Array, required: true },
  selectedPropertyId: { type: Number, default: null },
});

const emit = defineEmits([
  "update:selectedPropertyId",
  "assign-family",
  "add-tenant",
  "moveout-tenant",
  "add-note",
  "add-reminder",
  "update-reminder-status",
  "update-note-status",
  "update-note",
  "update-reminder",
  "remove:family-in-property"
]);

const selectedProperty = computed(() => {
  if (!props.selectedPropertyId) {
    return null;
  }

  return (
    props.properties.find(
      (property) => property.id === props.selectedPropertyId,
    ) ?? null
  );
});

const isAllSelected = computed(() => !props.selectedPropertyId);

const visibleProperties = computed(() => {
  if (isAllSelected.value) {
    return props.properties;
  }

  return selectedProperty.value ? [selectedProperty.value] : [];
});

const tenantRows = computed(() => {
  return visibleProperties.value.flatMap((property) => {
    const familyName = property.family?.familyName ?? "Not assigned";
    const tenants = property.family?.tenants ?? [];

    if (tenants.length === 0) {
      return [
        {
          key: `${property.id}-empty`,
          propertyId: property.id,
          propertyLabel: `${property.label} (${property.city}, ${property.state})`,
          familyName,
          tenantName: "No tenants",
          email: "-",
          phone: "-",
          moveInDate: "-",
          moveOutDate: "-",
        },
      ];
    }

    return tenants.map((tenant) => ({
      tenantId: tenant.id,
      familyId:  tenant.familyId,
      key: `${property.id}-${tenant.id}`,
      propertyId: property.id,
      propertyLabel: `${property.label} (${property.city}, ${property.state})`,
      familyName,
      tenantName: `${tenant.firstName} ${tenant.lastName}`,
      email: tenant.email ?? "-",
      phone: tenant.phone ?? "-",
      moveInDate: tenant.moveInDate
        ? new Date(tenant.moveInDate).toLocaleDateString()
        : "-",
      moveOutDate: tenant.moveOutDate
        ? new Date(tenant.moveOutDate).toLocaleDateString()
        : "-",
    }));
  });
});

const noteRows = computed(() => {
  return visibleProperties.value.flatMap((property) =>
    property.notes.map((note) => ({
      key: `${property.id}-${note.id}`,
      noteId: note.id,
      propertyLabel: `${property.label} (${property.city}, ${property.state})`,
      title: note.title,
      body: note.body,
      category: note.category,
      status: note.status,
    })),
  );
});

const reminderRows = computed(() => {
  return visibleProperties.value.flatMap((property) =>
    property.reminders.map((reminder) => ({
      key: `${property.id}-${reminder.id}`,
      reminderId: reminder.id,
      propertyLabel: `${property.label} (${property.city}, ${property.state})`,
      title: reminder.title,
      category: reminder.category,
      description: reminder.description,
      dueDateRaw: reminder.dueDate,
      dueDate: new Date(reminder.dueDate).toLocaleString(),
      status: reminder.status,
      completedAt: reminder.completedAt
        ? new Date(reminder.completedAt).toLocaleString()
        : "-",
    })),
  );
});

const familyModalOpen = ref(false);
const familyModalPropertyId = ref(null);
const familyForm = reactive({
  familyName: "",
});

const tenantModalOpen = ref(false);
const tenantModalFamilyId = ref(null);
const tenantForm = reactive({
  // fullName: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  moveInDate: "",
});

const noteModalOpen = ref(false);
const noteModalPropertyId = ref(null);
const noteForm = reactive({
  title: "",
  category: "maintenance",
  body: "",
});

const reminderModalOpen = ref(false);
const reminderModalPropertyId = ref(null);
const reminderForm = reactive({
  title: "",
  category: "pest-control",
  description: "",
  dueDate: "",
});

const noteEditModalOpen = ref(false);
const noteEditForm = reactive({
  noteId: null,
  title: "",
  category: "",
  body: "",
});

const reminderEditModalOpen = ref(false);
const reminderEditForm = reactive({
  reminderId: null,
  title: "",
  category: "",
  description: "",
  dueDate: "",
});

const noteStatusModalOpen = ref(false);
const noteStatusForm = reactive({
  noteId: null,
  status: "PENDING",
});

const openNoteStatusModal = (noteId, currentStatus) => {
  noteStatusForm.noteId = noteId;
  noteStatusForm.status = currentStatus;
  noteStatusModalOpen.value = true;
};

const closeNoteStatusModal = () => {
  noteStatusModalOpen.value = false;
  noteStatusForm.noteId = null;
  noteStatusForm.status = "PENDING";
};

const submitNoteStatus = () => {
  if (!noteStatusForm.noteId) {
    return;
  }

  emit("update-note-status", {
    noteId: noteStatusForm.noteId,
    status: noteStatusForm.status,
  });

  closeNoteStatusModal();
};

const reminderStatusModalOpen = ref(false);
const reminderStatusForm = reactive({
  reminderId: null,
  status: "PENDING",
});

const openFamilyModal = (propertyId) => {
  familyModalPropertyId.value = propertyId;
  familyForm.familyName = "";
  familyModalOpen.value = true;
};

const closeFamilyModal = () => {
  familyModalOpen.value = false;
  familyModalPropertyId.value = null;
};

const submitFamily = () => {
  if (!familyModalPropertyId.value) {
    return;
  }

  emit("assign-family", {
    propertyId: familyModalPropertyId.value,
    familyName: familyForm.familyName.trim(),
  });

  closeFamilyModal();
};

const openTenantModal = (familyId) => {
  tenantModalFamilyId.value = familyId;
  // tenantForm.fullName = "";
  tenantForm.firstName = "";
  tenantForm.lastName = "";
  tenantForm.email = "";
  tenantForm.phone = "";
  tenantForm.moveInDate = "";
  tenantModalOpen.value = true;
};

const closeTenantModal = () => {
  tenantModalOpen.value = false;
  tenantModalFamilyId.value = null;
};

const submitTenant = () => {
  if (!tenantModalFamilyId.value) {
    return;
  }

  emit("add-tenant", {
    familyId: tenantModalFamilyId.value,
    // fullName: tenantForm.fullName.trim(),
    firstName: tenantForm.firstName.trim(),
    lastName: tenantForm.lastName.trim(),
    email: tenantForm.email.trim() || undefined,
    phone: tenantForm.phone.trim() || undefined,
    moveInDate: tenantForm.moveInDate
      ? new Date(tenantForm.moveInDate).toISOString()
      : undefined,
  });

  closeTenantModal();
};

const removeFamilyInProperty = ({ propertyId, familyId }) => {
  emit("remove:family-in-property", {
    propertyId,
    familyId,
  });
};

const moveoutTenant = ({familyId, tenantId}) => {
  emit("moveout-tenant", {
    familyId: familyId,
    tenantId: tenantId,
  });
};

const openNoteModal = (propertyId) => {
  noteModalPropertyId.value = propertyId;
  noteForm.title = "";
  noteForm.category = "maintenance";
  noteForm.body = "";
  noteModalOpen.value = true;
};

const closeNoteModal = () => {
  noteModalOpen.value = false;
  noteModalPropertyId.value = null;
};

const submitNote = () => {
  if (!noteModalPropertyId.value) {
    return;
  }

  emit("add-note", {
    propertyId: noteModalPropertyId.value,
    title: noteForm.title.trim(),
    category: noteForm.category.trim(),
    body: noteForm.body.trim(),
  });

  closeNoteModal();
};

const openEditNoteModal = (row) => {
  noteEditForm.noteId = row.noteId;
  noteEditForm.title = row.title;
  noteEditForm.category = row.category;
  noteEditForm.body = row.body;
  noteEditModalOpen.value = true;
};

const closeEditNoteModal = () => {
  noteEditModalOpen.value = false;
  noteEditForm.noteId = null;
  noteEditForm.title = "";
  noteEditForm.category = "";
  noteEditForm.body = "";
};

const submitEditNote = () => {
  if (!noteEditForm.noteId) {
    return;
  }

  emit("update-note", {
    noteId: noteEditForm.noteId,
    title: noteEditForm.title.trim(),
    category: noteEditForm.category.trim(),
    body: noteEditForm.body.trim(),
  });

  closeEditNoteModal();
};

const toDateTimeLocalInput = (iso) => {
  const date = new Date(iso);
  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localTime.toISOString().slice(0, 16);
};

const openReminderModal = (propertyId) => {
  reminderModalPropertyId.value = propertyId;
  reminderForm.title = "";
  reminderForm.category = "pest-control";
  reminderForm.description = "";
  reminderForm.dueDate = "";
  reminderModalOpen.value = true;
};

const closeReminderModal = () => {
  reminderModalOpen.value = false;
  reminderModalPropertyId.value = null;
};

const submitReminder = () => {
  if (!reminderModalPropertyId.value || !reminderForm.dueDate) {
    return;
  }

  emit("add-reminder", {
    propertyId: reminderModalPropertyId.value,
    title: reminderForm.title.trim(),
    category: reminderForm.category.trim(),
    description: reminderForm.description.trim(),
    dueDate: new Date(reminderForm.dueDate).toISOString(),
  });

  closeReminderModal();
};

const openEditReminderModal = (row) => {
  reminderEditForm.reminderId = row.reminderId;
  reminderEditForm.title = row.title;
  reminderEditForm.category = row.category;
  reminderEditForm.description = row.description;
  reminderEditForm.dueDate = toDateTimeLocalInput(row.dueDateRaw);
  reminderEditModalOpen.value = true;
};

const closeEditReminderModal = () => {
  reminderEditModalOpen.value = false;
  reminderEditForm.reminderId = null;
  reminderEditForm.title = "";
  reminderEditForm.category = "";
  reminderEditForm.description = "";
  reminderEditForm.dueDate = "";
};

const submitEditReminder = () => {
  if (!reminderEditForm.reminderId || !reminderEditForm.dueDate) {
    return;
  }

  emit("update-reminder", {
    reminderId: reminderEditForm.reminderId,
    title: reminderEditForm.title.trim(),
    category: reminderEditForm.category.trim(),
    description: reminderEditForm.description.trim(),
    dueDate: new Date(reminderEditForm.dueDate).toISOString(),
  });

  closeEditReminderModal();
};

const openReminderStatusModal = (reminderId, currentStatus) => {
  reminderStatusForm.reminderId = reminderId;
  reminderStatusForm.status = currentStatus;
  reminderStatusModalOpen.value = true;
};

const closeReminderStatusModal = () => {
  reminderStatusModalOpen.value = false;
  reminderStatusForm.reminderId = null;
  reminderStatusForm.status = "PENDING";
};

const submitReminderStatus = () => {
  if (!reminderStatusForm.reminderId) {
    return;
  }

  emit("update-reminder-status", {
    reminderId: reminderStatusForm.reminderId,
    status: reminderStatusForm.status,
  });

  closeReminderStatusModal();
};

const onPropertySelect = (value) => {
  if (value === "all") {
    emit("update:selectedPropertyId", null);
    return;
  }

  const parsed = Number(value);
  emit(
    "update:selectedPropertyId",
    Number.isFinite(parsed) && parsed > 0 ? parsed : null,
  );
};
</script>

<template>
  <section class="family-shell">
    <article class="card">
      <div class="header-row">
        <h2>Family & Tenants</h2>
      </div>

      <label>
        Select Property
        <select
          :value="selectedPropertyId ?? ''"
          @change="onPropertySelect($event.target.value)"
        >
          <option value="all">ALL</option>
          <option
            v-for="property in properties"
            :key="property.id"
            :value="property.id"
          >
            {{ property.label }} - {{ property.city }}, {{ property.state }}
          </option>
        </select>
      </label>

      <div class="meta">
        <div>
          <p>
            <strong>Property:</strong>
            {{ isAllSelected ? "ALL" : selectedProperty?.label || "Unknown" }}
          </p>
          <p>
            <strong>Family:</strong>
            {{
              isAllSelected
                ? "ALL"
                : selectedProperty?.family?.familyName || "Not assigned"
            }}
          </p>
        </div>

        <div v-if="!isAllSelected && selectedProperty" class="action-row">
          <button type="button" @click="openFamilyModal(selectedProperty.id)">
            Assign Family
          </button>
          <button
            type="button"
            :disabled="!selectedProperty.family?.id"
            @click="
              selectedProperty.family?.id &&
              openTenantModal(selectedProperty.family.id)
            "
          >
            Add Tenant
          </button>
          <button type="button" @click="openNoteModal(selectedProperty.id)">
            Create Note
          </button>
          <button type="button" @click="openReminderModal(selectedProperty.id)">
            Create Reminder
          </button>

          <!-- Remove Family button at far right -->
          <button v-if="selectedProperty.id && selectedProperty.family" type="button" class="remove-btn" @click="removeFamilyInProperty({ propertyId: selectedProperty.id, familyId: selectedProperty.family.id })">Remove Family</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="ft-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Family</th>
              <th>Tenant</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Move In</th>
              <th>Move Out</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tenantRows" :key="row.key">
              <td>{{ row.propertyLabel }}</td>
              <td>{{ row.familyName }}</td>
              <td>{{ row.tenantName }}</td>
              <td>{{ row.email }}</td>
              <td>{{ row.phone }}</td>
              <td>{{ row.moveInDate }}</td>
              <td>{{ row.moveOutDate }}</td>
              <td>
                <button
                  v-if="!isAllSelected && row.tenantId && row.moveOutDate && isNaN(new Date(row.moveOutDate))"
                  type="button"
                  class="danger table-btn"
                  @click="moveoutTenant({ familyId: row.familyId, tenantId: row.tenantId })"
                >
                  Move-out Tenant
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <section class="details-section">
        <h3>Notes Details</h3>
        <div class="table-wrap">
          <table class="ft-table details-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Title</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="noteRows.length === 0">
                <td colspan="5">No notes available.</td>
              </tr>
              <tr v-for="row in noteRows" v-else :key="row.key">
                <td>{{ row.propertyLabel }}</td>
                <td>{{ row.title }}</td>
                <td>{{ row.body }}</td>
                <td>{{ row.status }}</td>
                <td class="table-actions">
                  <button
                    v-if="!isAllSelected"
                    type="button"
                    class="table-btn"
                    @click="openEditNoteModal(row)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="!isAllSelected"
                    type="button"
                    class="table-btn"
                    @click="openNoteStatusModal(row.noteId, row.status)"
                  >
                    Status
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Reminders Details</h3>
        <div class="table-wrap">
          <table class="ft-table details-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Title</th>
                <th>Description</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="reminderRows.length === 0">
                <td colspan="6">No reminders available.</td>
              </tr>
              <tr v-for="row in reminderRows" v-else :key="row.key">
                <td>{{ row.propertyLabel }}</td>
                <td>{{ row.title }}</td>
                <td>{{ row.description }}</td>
                <td>{{ row.dueDate }}</td>
                <td>{{ row.status }}</td>
                <td class="table-actions">
                  <button
                    v-if="!isAllSelected"
                    type="button"
                    class="table-btn"
                    @click="openEditReminderModal(row)"
                  >
                    Edit
                  </button>
                  <button
                    v-if="!isAllSelected"
                    type="button"
                    class="table-btn"
                    @click="openReminderStatusModal(row.reminderId, row.status)"
                  >
                    Status
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </article>

    <div
      v-if="familyModalOpen"
      class="modal-overlay"
      @click.self="closeFamilyModal"
    >
      <div class="modal-card">
        <h3>Assign Family</h3>
        <form class="stack" @submit.prevent="submitFamily">
          <input
            v-model="familyForm.familyName"
            placeholder="Family name"
            required
          />
          <div class="modal-actions">
            <button type="button" class="secondary" @click="closeFamilyModal">
              Cancel
            </button>
            <button type="submit">Assign</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="tenantModalOpen"
      class="modal-overlay"
      @click.self="closeTenantModal"
    >
      <div class="modal-card">
        <h3>Add Tenant</h3>
        <form class="stack" @submit.prevent="submitTenant">
          <!-- <input
            v-model="tenantForm.fullName"
            placeholder="Full name"
            required
          /> -->
          <input
            v-model="tenantForm.firstName"
            placeholder="First name"
            required
          />
          <input
            v-model="tenantForm.lastName"
            placeholder="Last name"
            required
          />
          <input v-model="tenantForm.email" placeholder="Email" type="email" />
          <input v-model="tenantForm.phone" placeholder="Phone" />
          <input v-model="tenantForm.moveInDate" type="datetime-local" />
          <div class="modal-actions">
            <button type="button" class="secondary" @click="closeTenantModal">
              Cancel
            </button>
            <button type="submit">Add</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="noteModalOpen"
      class="modal-overlay"
      @click.self="closeNoteModal"
    >
      <div class="modal-card">
        <h3>Create Note</h3>
        <form class="stack" @submit.prevent="submitNote">
          <input v-model="noteForm.title" placeholder="Note title" required />
          <input v-model="noteForm.category" placeholder="Category" required />
          <textarea
            v-model="noteForm.body"
            placeholder="Description"
            rows="4"
            required
          />
          <div class="modal-actions">
            <button type="button" class="secondary" @click="closeNoteModal">
              Cancel
            </button>
            <button type="submit">Create</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="reminderModalOpen"
      class="modal-overlay"
      @click.self="closeReminderModal"
    >
      <div class="modal-card">
        <h3>Create Reminder</h3>
        <form class="stack" @submit.prevent="submitReminder">
          <input
            v-model="reminderForm.title"
            placeholder="Reminder title"
            required
          />
          <input
            v-model="reminderForm.category"
            placeholder="Category"
            required
          />
          <textarea
            v-model="reminderForm.description"
            placeholder="Description"
            rows="4"
            required
          />
          <input
            v-model="reminderForm.dueDate"
            type="datetime-local"
            required
          />
          <div class="modal-actions">
            <button type="button" class="secondary" @click="closeReminderModal">
              Cancel
            </button>
            <button type="submit">Create</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="noteStatusModalOpen"
      class="modal-overlay"
      @click.self="closeNoteStatusModal"
    >
      <div class="modal-card">
        <h3>Update Note Status</h3>
        <form class="stack" @submit.prevent="submitNoteStatus">
          <select v-model="noteStatusForm.status">
            <option value="PENDING">PENDING</option>
            <option value="DONE">DONE</option>
            <option value="CANCELED">CANCELED</option>
          </select>
          <div class="modal-actions">
            <button
              type="button"
              class="secondary"
              @click="closeNoteStatusModal"
            >
              Cancel
            </button>
            <button type="submit">Update Status</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="noteEditModalOpen"
      class="modal-overlay"
      @click.self="closeEditNoteModal"
    >
      <div class="modal-card">
        <h3>Update Note</h3>
        <form class="stack" @submit.prevent="submitEditNote">
          <input
            v-model="noteEditForm.title"
            placeholder="Note title"
            required
          />
          <input
            v-model="noteEditForm.category"
            placeholder="Category"
            required
          />
          <textarea
            v-model="noteEditForm.body"
            placeholder="Description"
            rows="4"
            required
          />
          <div class="modal-actions">
            <button type="button" class="secondary" @click="closeEditNoteModal">
              Cancel
            </button>
            <button type="submit">Update</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="reminderEditModalOpen"
      class="modal-overlay"
      @click.self="closeEditReminderModal"
    >
      <div class="modal-card">
        <h3>Update Reminder</h3>
        <form class="stack" @submit.prevent="submitEditReminder">
          <input
            v-model="reminderEditForm.title"
            placeholder="Reminder title"
            required
          />
          <input
            v-model="reminderEditForm.category"
            placeholder="Category"
            required
          />
          <textarea
            v-model="reminderEditForm.description"
            placeholder="Description"
            rows="4"
            required
          />
          <input
            v-model="reminderEditForm.dueDate"
            type="datetime-local"
            required
          />
          <div class="modal-actions">
            <button
              type="button"
              class="secondary"
              @click="closeEditReminderModal"
            >
              Cancel
            </button>
            <button type="submit">Update</button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="reminderStatusModalOpen"
      class="modal-overlay"
      @click.self="closeReminderStatusModal"
    >
      <div class="modal-card">
        <h3>Update Reminder Status</h3>
        <form class="stack" @submit.prevent="submitReminderStatus">
          <select v-model="reminderStatusForm.status">
            <option value="PENDING">PENDING</option>
            <option value="DONE">DONE</option>
            <option value="CANCELED">CANCELED</option>
          </select>
          <div class="modal-actions">
            <button
              type="button"
              class="secondary"
              @click="closeReminderStatusModal"
            >
              Cancel
            </button>
            <button type="submit">Update Status</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.family-shell {
  display: grid;
  gap: 1rem;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.action-row {
  margin-top: 0.7rem;
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.details-section {
  margin-top: 1rem;
  display: grid;
  gap: 0.7rem;
}

.details-section h3 {
  margin: 0.2rem 0 0;
  color: #23485d;
}

.details-table {
  min-width: 980px;
}

.table-btn {
  padding: 0.36rem 0.55rem;
  font-size: 0.82rem;
}

.table-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid #dfeaf4;
  border-radius: 12px;
}

.ft-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

.ft-table th,
.ft-table td {
  border-bottom: 1px solid #edf3f8;
  text-align: left;
  padding: 0.72rem;
  font-size: 0.9rem;
}

.ft-table th {
  background: #f5fbff;
  color: #355266;
  font-weight: 700;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(8, 20, 29, 0.45);
  display: grid;
  place-items: center;
  z-index: 30;
}

.modal-card {
  width: min(440px, calc(100vw - 2rem));
  background: #fff;
  border-radius: 14px;
  border: 1px solid #d7e4ee;
  padding: 1rem;
  box-shadow: 0 12px 35px rgba(4, 24, 34, 0.2);
}

.stack {
  display: grid;
  gap: 0.55rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 0.4rem;
}

.secondary {
  background: #dce9f1;
  color: #1d3a4a;
}
</style>
