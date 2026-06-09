/* ==========================================================================
   WETCOAL SEPTIC TANK ASSESSMENT FORM — JAVASCRIPT CONTROLLER
   Author: Antigravity AI
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // State variables

  // DOM Elements
  const form = document.getElementById("assessment-form");
  const btnSubmit = document.getElementById("btn-submit");
  
  // Toggles
  const typeRectangular = document.getElementById("type-rectangular");
  const typeCircular = document.getElementById("type-circular");
  const unitFt = document.getElementById("unit-ft");
  const unitM = document.getElementById("unit-m");
  
  // Containers
  const rectFields = document.getElementById("rectangular-fields");
  const circFields = document.getElementById("circular-fields");
  const capacityBox = document.getElementById("capacity-box");
  const calculatedVolume = document.getElementById("calculated-volume");
  
  // Inputs
  const dimensionInputs = document.querySelectorAll(".dimension-input");
  
  // Contaminants checkboxes
  const contamCheckboxes = document.querySelectorAll('#contaminants-group input[type="checkbox"]');
  const contamNone = document.getElementById("contam-none");





  // Success Modal Elements
  const successModal = document.getElementById("success-modal");
  const btnCloseModal = document.getElementById("btn-close-modal");
  const successPhone = document.getElementById("success-phone");
  const successRefCode = document.getElementById("success-ref-code");

  /* ==========================================
     1. TANK TYPE & UNIT TOGGLE LOGIC
     ========================================== */
  
  function handleTypeChange() {
    if (typeRectangular.checked) {
      // Show rectangular, hide circular
      rectFields.classList.remove("fade-hide");
      rectFields.classList.add("fade-show");
      circFields.classList.remove("fade-show");
      circFields.classList.add("fade-hide");
      
      // Clear circular inputs
      document.getElementById("circ_diameter").value = "";
      document.getElementById("circ_depth").value = "";
      clearFieldError("circ_diameter");
      clearFieldError("circ_depth");
      
      // Show capacity box
      capacityBox.classList.remove("fade-hide");
      capacityBox.classList.add("fade-show");
    } else if (typeCircular.checked) {
      // Show circular, hide rectangular
      circFields.classList.remove("fade-hide");
      circFields.classList.add("fade-show");
      rectFields.classList.remove("fade-show");
      rectFields.classList.add("fade-hide");
      
      // Clear rectangular inputs
      document.getElementById("rect_length").value = "";
      document.getElementById("rect_width").value = "";
      document.getElementById("rect_height").value = "";
      clearFieldError("rect_length");
      clearFieldError("rect_width");
      clearFieldError("rect_height");
      
      // Show capacity box
      capacityBox.classList.remove("fade-hide");
      capacityBox.classList.add("fade-show");
    }
    
    // Clear type toggle validation error if any
    clearFieldError("tank_type");
    calculateVolume();
  }

  typeRectangular.addEventListener("change", handleTypeChange);
  typeCircular.addEventListener("change", handleTypeChange);

  // Unit toggle suffix labels updates
  function handleUnitChange() {
    // Remove default active styling on initial page load toggle
    document.querySelectorAll("#unit-group .toggle-btn").forEach(btn => {
      btn.classList.remove("active-initial");
    });

    const activeUnit = unitFt.checked ? "ft" : "m";
    document.querySelectorAll(".unit-label").forEach(el => {
      el.textContent = activeUnit;
    });
    calculateVolume();
  }

  unitFt.addEventListener("change", handleUnitChange);
  unitM.addEventListener("change", handleUnitChange);

  /* ==========================================
     2. LIVE TANK CAPACITY CALCULATOR
     ========================================== */

  function calculateVolume() {
    const isRect = typeRectangular.checked;
    const isCirc = typeCircular.checked;
    const isFt = unitFt.checked;
    const factor = isFt ? 28.317 : 1000;
    
    let volume = 0;
    let valid = false;

    if (isRect) {
      const l = parseFloat(document.getElementById("rect_length").value);
      const w = parseFloat(document.getElementById("rect_width").value);
      const h = parseFloat(document.getElementById("rect_height").value);

      if (!isNaN(l) && l > 0 && !isNaN(w) && w > 0 && !isNaN(h) && h > 0) {
        volume = l * w * h * factor;
        valid = true;
      }
    } else if (isCirc) {
      const d = parseFloat(document.getElementById("circ_diameter").value);
      const depth = parseFloat(document.getElementById("circ_depth").value);

      if (!isNaN(d) && d > 0 && !isNaN(depth) && depth > 0) {
        // Volume of cylinder = pi * r^2 * h
        volume = Math.PI * Math.pow(d / 2, 2) * depth * factor;
        valid = true;
      }
    }

    if (valid) {
      calculatedVolume.textContent = Math.round(volume).toLocaleString("en-IN") + " Litres";
    } else {
      calculatedVolume.textContent = "0 Litres";
    }
  }

  // Bind live calculation event to dimension inputs
  dimensionInputs.forEach(input => {
    input.addEventListener("input", () => {
      // Clear dimension field error as user types a valid positive number
      const val = parseFloat(input.value);
      if (!isNaN(val) && val > 0) {
        clearFieldError(input.id);
      }
      calculateVolume();
    });
  });

  /* ==========================================
     3. CONTAMINANTS MUTUAL EXCLUSION LOGIC
     ========================================== */

  contamCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", (e) => {
      const target = e.target;
      
      if (target === contamNone) {
        if (contamNone.checked) {
          // Deselect all other options
          contamCheckboxes.forEach(cb => {
            if (cb !== contamNone) cb.checked = false;
          });
        }
      } else {
        if (target.checked) {
          // Deselect "None of the above"
          contamNone.checked = false;
        }
      }
    });
  });





  /* ==========================================
     6. FORM VALIDATION UTILITIES
     ========================================== */

  function setFieldError(fieldId, errorText) {
    const fieldInput = document.getElementById(fieldId);
    let errorSpan = document.getElementById(`error-${fieldId}`);
    
    // For custom elements like radio groups
    if (fieldId === "tank_type") {
      const group = document.getElementById("tank-type-group");
      group.classList.add("invalid-field");
      const formGroup = group.closest(".form-group");
      if (formGroup) {
        formGroup.classList.add("has-error");
      }
      return;
    }
    if (fieldId === "fill_speed") {
      const formGroup = document.getElementById("error-fill_speed").closest(".form-group");
      if (formGroup) {
        formGroup.classList.add("has-error");
      }
      return;
    }
    if (fieldId === "mgmt_system") {
      const formGroup = document.getElementById("error-mgmt_system").closest(".form-group");
      if (formGroup) {
        formGroup.classList.add("has-error");
      }
      return;
    }

    if (fieldInput) {
      fieldInput.classList.add("invalid-field");
      const formGroup = fieldInput.closest(".form-group");
      if (formGroup) {
        formGroup.classList.add("has-error");
      }
    }
  }

  function clearFieldError(fieldId) {
    const fieldInput = document.getElementById(fieldId);
    
    if (fieldId === "tank_type") {
      const group = document.getElementById("tank-type-group");
      group.classList.remove("invalid-field");
      const formGroup = group.closest(".form-group");
      if (formGroup) {
        formGroup.classList.remove("has-error");
      }
      return;
    }
    if (fieldId === "fill_speed") {
      const formGroup = document.getElementById("error-fill_speed").closest(".form-group");
      if (formGroup) {
        formGroup.classList.remove("has-error");
      }
      return;
    }
    if (fieldId === "mgmt_system") {
      const formGroup = document.getElementById("error-mgmt_system").closest(".form-group");
      if (formGroup) {
        formGroup.classList.remove("has-error");
      }
      return;
    }

    if (fieldInput) {
      fieldInput.classList.remove("invalid-field");
      const formGroup = fieldInput.closest(".form-group");
      if (formGroup) {
        formGroup.classList.remove("has-error");
      }
    }
  }

  function clearAllErrors() {
    const errorContainers = document.querySelectorAll(".form-group");
    errorContainers.forEach(container => {
      container.classList.remove("has-error");
    });
    
    const invalidInputs = document.querySelectorAll(".invalid-field, .form-input, .form-textarea, .btn-group-toggle");
    invalidInputs.forEach(el => {
      el.classList.remove("invalid-field");
    });
  }

  // Add individual focus/input listeners to clear errors on typing
  ["company_name", "full_name", "full_address", "town_village", "city"].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", () => {
        if (input.value.trim() !== "") {
          clearFieldError(id);
        }
      });
    }
  });

  // Custom validation listeners for phone and pincode
  const phoneInput = document.getElementById("phone_number");
  phoneInput.addEventListener("input", () => {
    const val = phoneInput.value.replace(/\D/g, ""); // extract numbers
    if (val.length === 10) {
      clearFieldError("phone_number");
    }
  });

  const pincodeInput = document.getElementById("pincode");
  pincodeInput.addEventListener("input", () => {
    const val = pincodeInput.value.replace(/\D/g, "");
    if (val.length === 6) {
      clearFieldError("pincode");
    }
  });

  // Clear fill rate error on radio select
  const fillRadios = document.querySelectorAll('input[name="Fill Rate"]');
  fillRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      clearFieldError("fill_speed");
    });
  });

  // Clear existing management system error on radio select
  const mgmtRadios = document.querySelectorAll('input[name="Existing Management System"]');
  mgmtRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      clearFieldError("mgmt_system");
    });
  });

  /* ==========================================
     7. SUBMIT & INTEGRATION WITH FORMSPREE
     ========================================== */

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearAllErrors();
    
    let isFormValid = true;
    let firstErrorElement = null;

    // Helper function to flag error and track the first one to scroll into view
    function flagError(id, msg) {
      isFormValid = false;
      setFieldError(id);
      
      if (!firstErrorElement) {
        if (id === "tank_type") {
          firstErrorElement = document.getElementById("tank-type-group");
        } else if (id === "fill_speed") {
          firstErrorElement = document.getElementById("error-fill_speed").closest(".form-group");
        } else if (id === "mgmt_system") {
          firstErrorElement = document.getElementById("error-mgmt_system").closest(".form-group");
        } else {
          firstErrorElement = document.getElementById(id);
        }
      }
    }

    // 1. Validate Section 1: Contact Details
    const company = document.getElementById("company_name").value.trim();
    if (!company) flagError("company_name");

    const name = document.getElementById("full_name").value.trim();
    if (!name) flagError("full_name");

    const phone = document.getElementById("phone_number").value.trim();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) flagError("phone_number");

    const address = document.getElementById("full_address").value.trim();
    if (!address) flagError("full_address");

    const pincode = document.getElementById("pincode").value.trim();
    const cleanPincode = pincode.replace(/\D/g, "");
    if (cleanPincode.length !== 6) flagError("pincode");

    const village = document.getElementById("town_village").value.trim();
    if (!village) flagError("town_village");

    const city = document.getElementById("city").value.trim();
    if (!city) flagError("city");

    // 2. Validate Section 2: Tank Specifications
    const isRect = typeRectangular.checked;
    const isCirc = typeCircular.checked;

    if (!isRect && !isCirc) {
      flagError("tank_type");
    } else {
      if (isRect) {
        const rl = parseFloat(document.getElementById("rect_length").value);
        const rw = parseFloat(document.getElementById("rect_width").value);
        const rh = parseFloat(document.getElementById("rect_height").value);

        if (isNaN(rl) || rl <= 0) flagError("rect_length");
        if (isNaN(rw) || rw <= 0) flagError("rect_width");
        if (isNaN(rh) || rh <= 0) flagError("rect_height");
      } else {
        const cd = parseFloat(document.getElementById("circ_diameter").value);
        const cdepth = parseFloat(document.getElementById("circ_depth").value);

        if (isNaN(cd) || cd <= 0) flagError("circ_diameter");
        if (isNaN(cdepth) || cdepth <= 0) flagError("circ_depth");
      }
    }

    // Validate fill rate radio
    const fillRateSelected = document.querySelector('input[name="Fill Rate"]:checked');
    if (!fillRateSelected) flagError("fill_speed");

    // Validate existing management system radio
    const mgmtSystemSelected = document.querySelector('input[name="Existing Management System"]:checked');
    if (!mgmtSystemSelected) flagError("mgmt_system");

    // Scroll first error into view
    if (!isFormValid) {
      if (firstErrorElement) {
        firstErrorElement.scrollIntoView({ behavior: "smooth", block: "center" });
        // focus the input if possible
        if (typeof firstErrorElement.focus === "function") {
          firstErrorElement.focus();
        }
      }
      return;
    }

    // Submit form via fetch AJAX
    submitFormViaAjax(phone);
  });

  function submitFormViaAjax(enteredPhone) {
    // Show spinner inside button
    btnSubmit.classList.add("loading");
    
    // Construct FormData object
    const formData = new FormData(form);

    // Fetch submit POST to Formspree endpoint
    fetch(form.action, {
      method: "POST",
      body: formData,
      headers: {
        "Accept": "application/json"
      }
    })
    .then(response => {
      if (response.ok) {
        handleSuccess(enteredPhone);
      } else {
        return response.json().then(data => {
          if (Object.hasOwn(data, 'errors')) {
            alert("Submission error: " + data.errors.map(error => error.message).join(", "));
          } else {
            alert("Oops! There was a problem submitting your assessment. Please check details and try again.");
          }
          btnSubmit.classList.remove("loading");
        });
      }
    })
    .catch(error => {
      console.error("Submission fetch error: ", error);
      alert("Form submission failed. Please check your internet connection and try again.");
      btnSubmit.classList.remove("loading");
    });
  }

  function handleSuccess(phoneNum) {
    // Generate Random 6 digit Code WC-XXXXXX
    const randomCode = Math.floor(100000 + Math.random() * 900000);
    const refCode = `WC-${randomCode}`;
    
    // Populate Success Modal Fields
    successPhone.textContent = phoneNum;
    successRefCode.textContent = refCode;
    
    // Open Modal
    successModal.classList.add("active");
    
    // Reset page states
    form.reset();
    
    // Reset units suffixes to ft
    document.querySelectorAll(".unit-label").forEach(el => {
      el.textContent = "ft";
    });



    // Hide tank fields and capacity box
    rectFields.classList.remove("fade-show");
    rectFields.classList.add("fade-hide");
    circFields.classList.remove("fade-show");
    circFields.classList.add("fade-hide");
    capacityBox.classList.remove("fade-show");
    capacityBox.classList.add("fade-hide");

    // Re-enable button state
    btnSubmit.classList.remove("loading");
  }

  // Close Success Modal Handler
  btnCloseModal.addEventListener("click", () => {
    successModal.classList.remove("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Make close modal clicking overlay background close it as well
  successModal.addEventListener("click", (e) => {
    if (e.target === successModal) {
      successModal.classList.remove("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
});
