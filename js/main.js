// =====================
// GLOBAL VARIABLES
// =====================
let contentData = document.getElementById("content");
let searchContainer = document.getElementById("searchContainer");
let isOpen = false;
let submitBtn;

// =====================
// INITIAL LOAD
// =====================
$(document).ready(function () {
  fetchMealsByName("").then(() => {
    $(".loader-container").fadeOut(300);
  });
});

// =====================
// SIDEBAR TOGGLE
// =====================
$("#toggleBtn").on("click", function () {
  if (!isOpen) {
    $("#sidebar").css("left", "0px");
    isOpen = true;
    $(this).removeClass("fa-bars").addClass("fa-xmark");
  } else {
    $("#sidebar").css("left", "-255px");
    isOpen = false;
    $(this).removeClass("fa-xmark").addClass("fa-bars");
  }
});

$("#sidebar .links li").on("click", function () {
  $("#sidebar").css("left", "-255px");
  isOpen = false;
  $("#toggleBtn").removeClass("fa-xmark").addClass("fa-bars");
});

// =====================
// HOME BUTTON
// =====================
function backToHome() {
  location.reload();
}

// =====================
// RENDER MEALS LIST
// =====================
function renderMealsList(list) {
  let html = "";

  for (let meal of list) {
    html += `
        <div class="card rounded-xl relative cursor-pointer overflow-hidden h-80"
            onclick="fetchMealDetails('${meal.idMeal}')">

          <div class="absolute w-full h-full top-0 left-0 bg-white opacity-75 z-30 overlay">
            <div class="h-full flex justify-center items-center">
              <h1 class="text-2xl font-bold">${meal.strMeal}</h1>
            </div>
          </div>

          <img src="${meal.strMealThumb}" class="w-full h-full object-cover" />
        </div>
    `;
  }

  contentData.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-7xl">
      ${html}
    </div>
  `;
}

// =====================
// SEARCH PAGE
// =====================
function showSearchPage() {
  searchContainer.innerHTML = `
    <input
      type="text"
      id="searchByName"
      onkeyup="fetchMealsByName(this.value)"
      placeholder="Search By Name..."
      class="w-1/2 px-4 py-2 rounded-lg border border-gray-300 bg-transparent text-white placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-150 ease-in-out mb-11"
    />
    <input
      type="text"
      id="searchByFL"
      onkeyup="searchByFL(this.value)"
      placeholder="Search By First Letter..."
      maxlength="1"
      class="w-1/2 px-4 py-2 rounded-lg border border-gray-300 bg-transparent text-white placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-150 ease-in-out mb-11"
    />
  `;

  contentData.innerHTML = "";
}

// =====================
// FETCH MEALS BY NAME
// =====================
async function fetchMealsByName(mealName) {
  $(".loader-container").fadeIn(300);

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(
        mealName
      )}`
    );
    const data = await res.json();

    if (data.meals) {
      renderMealsList(data.meals);
    } else {
      contentData.innerHTML = `<h2 class="text-white text-3xl">No meals found for "${mealName}"</h2>`;
    }
  } catch (err) {
    console.error("Error fetching meals:", err);
    contentData.innerHTML = `<h2 class="text-white text-3xl">Error loading meals</h2>`;
  } finally {
    $(".loader-container").fadeOut(300);
  }
}

// =====================
// SEARCH BY FIRST LETTER
// =====================
async function searchByFL(letter) {
  $(".loader-container").fadeIn(300);

  try {
    if (letter === "") letter = "a";

    let res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?f=${letter}`
    );
    res = await res.json();

    if (res.meals) {
      renderMealsList(res.meals);
    } else {
      contentData.innerHTML = `<h2 class="text-white text-3xl">No meals found for "${letter}"</h2>`;
    }
  } catch (err) {
    console.error("Error fetching meals:", err);
    contentData.innerHTML = `<h2 class="text-white text-3xl">Error loading meals</h2>`;
  } finally {
    $(".loader-container").fadeOut(300);
  }
}

// =====================
// SHOW MEAL DETAILS
// =====================
function showMealDetails(meal) {
  $(searchContainer).empty();
  let ingredientsList = "";
  let tagsList = "";

  // Ingredients
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ing && ing.trim() !== "") {
      ingredientsList += `<span class="px-4 py-2 bg-teal-700 text-white rounded-md border border-teal-600">${measure} ${ing}</span>`;
    }
  }

  // Tags
  const tagsArray = meal.strTags ? meal.strTags.split(",") : [];
  for (let tag of tagsArray) {
    tagsList += `<span class="px-4 py-2 bg-purple-700 text-white rounded-md border border-purple-600">${tag}</span>`;
  }

  contentData.innerHTML = `
    <div class="max-w-7xl mx-auto flex gap-8 items-start">
      <div class="w-[400px] flex flex-col">
        <img src="${meal.strMealThumb}" alt="${
    meal.strMeal
  }" class="rounded-lg" />
        <h1 class="text-4xl font-bold mt-4 text-white">${meal.strMeal}</h1>
      </div>

      <div class="flex-1">
        <h2 class="text-3xl font-bold mb-4 text-white">Instructions</h2>
        <p class="text-gray-300 leading-relaxed mb-6">${
          meal.strInstructions
        }</p>

        <h3 class="text-xl font-bold mb-2 text-white">
          Area: <span class="font-normal">${meal.strArea}</span>
        </h3>

        <h3 class="text-xl font-bold mb-4 text-white">
          Category: <span class="font-normal">${meal.strCategory}</span>
        </h3>

        <h3 class="text-xl font-bold mb-4 text-white">Recipes:</h3>
        <div class="flex flex-wrap gap-3 mb-4">
          ${ingredientsList}
        </div>

        <h3 class="text-2xl font-bold mb-4 text-white">Tags:</h3>
        <div class="flex flex-wrap gap-3 mb-6">
          ${tagsList}
        </div>

        <div class="flex gap-3">
          <a class="px-6 py-2 bg-green-700 text-white rounded-md font-semibold hover:bg-green-600"
             target="_blank"
             href="${meal.strSource || "#"}">
            Source
          </a>

          <a class="px-6 py-2 bg-red-600 text-white rounded-md font-semibold hover:bg-red-500"
             target="_blank"
             href="${meal.strYoutube || "#"}">
            YouTube
          </a>
        </div>
      </div>
    </div>
  `;
}

// =====================
// FETCH MEAL DETAILS
// =====================
async function fetchMealDetails(mealID) {
  isOpen = false;
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealID}`
  );
  res = await res.json();

  showMealDetails(res.meals[0]);

  $(".loader-container").fadeOut(300);
}

// =====================
// CATEGORY LIST
// =====================
function renderCategoryList(categories) {
  let html = "";

  for (let categoryItem of categories) {
    const catName = categoryItem.strCategory;
    const catImg = categoryItem.strCategoryThumb;
    const catDesc = categoryItem.strCategoryDescription
      .split(" ")
      .slice(0, 20)
      .join(" ");

    html += `
      <div class="card rounded-xl relative cursor-pointer overflow-hidden"
           onclick="fetchCategoryMeals('${catName}')">

        <div class="absolute w-full h-full top-0 left-0 bg-white opacity-75 z-30 overlay">
          <div class="h-full flex flex-col justify-center items-center">
            <h1 class="text-2xl font-bold">${catName}</h1>
            <p class="mt-2 px-4 text-center text-sm">${catDesc}...</p>
          </div>
        </div>

        <img src="${catImg}" class="w-full object-cover" />
      </div>
    `;
  }

  contentData.innerHTML = `    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-7xl">
      ${html}
    </div>`;
}

// =====================
// FETCH CATEGORIES
// =====================
async function fetchCategories() {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);
  searchContainer.innerHTML = "";

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/categories.php`
  );
  res = await res.json();

  renderCategoryList(res.categories);
  $(".loader-container").fadeOut(300);
}

// =====================
// FETCH CATEGORY MEALS
// =====================
async function fetchCategoryMeals(category) {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`
  );
  res = await res.json();

  renderMealsList(res.meals.slice(0, 20));
  $(".loader-container").fadeOut(300);
}

// =====================
// AREA LIST
// =====================
function renderAreaList(list) {
  let html = "";
  for (let areaItem of list) {
    html += `
      <div onclick="fetchAreaMeals('${areaItem.strArea}')" class="flex flex-col items-center cursor-pointer">
        <i class="fa-solid fa-city text-6xl text-white mb-4"></i>
        <h2 class="text-white text-2xl font-bold">${areaItem.strArea}</h2>
      </div>
    `;
  }

  contentData.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 w-full max-w-7xl">
      ${html}
    </div>
  `;
}

// =====================
// FETCH AREA LIST
// =====================
async function fetchArea() {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  searchContainer.innerHTML = "";

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?a=list`
  );
  res = await res.json();

  renderAreaList(res.meals);
  $(".loader-container").fadeOut(300);
}

// =====================
// FETCH AREA MEALS
// =====================
async function fetchAreaMeals(area) {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`
  );
  res = await res.json();

  renderMealsList(res.meals.slice(0, 20));
  $(".loader-container").fadeOut(300);
}

// =====================
// RENDER INGREDIENTS LIST
// =====================
function renderIngredientsList(list) {
  let html = "";
  for (let ingredientItem of list) {
    html += `
      <div onclick="fetchIngredientMeals('${
        ingredientItem.strIngredient
      }')" class="flex flex-col items-center cursor-pointer">
        <i class="fa-solid fa-bowl-food text-6xl text-white mb-4"></i>
        <h2 class="text-white text-2xl font-bold">${
          ingredientItem.strIngredient
        }</h2>
        <p class="text-white text-center mt-2">${ingredientItem.strDescription
          .split(" ")
          .slice(0, 20)
          .join(" ")}...</p>
      </div>
    `;
  }

  contentData.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 w-full max-w-7xl">
      ${html}
    </div>
  `;
}

// =====================
// FETCH INGREDIENTS
// =====================
async function fetchIngredients() {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  searchContainer.innerHTML = "";

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/list.php?i=list`
  );
  res = await res.json();

  renderIngredientsList(res.meals.slice(0, 20));
  $(".loader-container").fadeOut(300);
}

// =====================
// FETCH INGREDIENTS MEALS
// =====================
async function fetchIngredientMeals(ingredient) {
  contentData.innerHTML = "";
  $(".loader-container").fadeIn(300);

  let res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
  );
  res = await res.json();

  renderMealsList(res.meals.slice(0, 20));
  $(".loader-container").fadeOut(300);
}

// =====================
// SHOW CONTACT FORM
// =====================
function showContactForm() {
  const formHTML = `
      <div class="w-full max-w-4xl bg-transparent p-8 rounded-xl shadow-lg text-white">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <input id="fullName" type="text" placeholder="Enter Your Name" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="nameError" class="text-red-500 mt-2 text-sm hidden">
              Special characters and numbers not allowed
            </div>
          </div>

          <div>
            <input id="emailAddr" type="email" placeholder="Enter Your Email" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="emailError" class="text-red-500 mt-2 text-sm hidden">
              Email not valid *example@domain.com*
            </div>
          </div>

          <div>
            <input id="phoneNumber" type="text" placeholder="Enter Your Phone" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="phoneError" class="text-red-500 mt-2 text-sm hidden">
              Enter valid phone number
            </div>
          </div>

          <div>
            <input id="userAge" type="number" placeholder="Enter Your Age" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="ageError" class="text-red-500 mt-2 text-sm hidden">
              Enter valid age
            </div>
          </div>

          <div>
            <input id="passwordMain" type="password" placeholder="Enter Your Password" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="passwordError" class="text-red-500 mt-2 text-sm hidden">
              Minimum 8 characters, at least one letter and one number
            </div>
          </div>

          <div>
            <input id="passwordConfirm" type="password" placeholder="Confirm Password" class="w-full px-4 py-2 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <div id="confirmError" class="text-red-500 mt-2 text-sm hidden">
              Passwords do not match
            </div>
          </div>

        </div>

        <button id="formSubmitBtn" disabled class="mt-6 w-full py-2 bg-red-600 hover:bg-red-500 rounded-lg text-white font-semibold transition-colors">
          Submit
        </button>
        </div>
  `;

  $("#content").html(formHTML);

  const $submitBtn = $("#formSubmitBtn");

  const touched = {
    name: false,
    email: false,
    phone: false,
    age: false,
    password: false,
    confirm: false,
  };

  $("#fullName").focus(() => (touched.name = true));
  $("#emailAddr").focus(() => (touched.email = true));
  $("#phoneNumber").focus(() => (touched.phone = true));
  $("#userAge").focus(() => (touched.age = true));
  $("#passwordMain").focus(() => (touched.password = true));
  $("#passwordConfirm").focus(() => (touched.confirm = true));

  function validateInputs() {
    let valid = true;

    const nameVal = $("#fullName").val();
    if (!/^[a-zA-Z\s]+$/.test(nameVal)) {
      $("#nameError").removeClass("hidden");
      valid = false;
    } else {
      $("#nameError").addClass("hidden");
    }

    const emailVal = $("#emailAddr").val();
    if (!/^\S+@\S+\.\S+$/.test(emailVal)) {
      $("#emailError").removeClass("hidden");
      valid = false;
    } else {
      $("#emailError").addClass("hidden");
    }

    const phoneVal = $("#phoneNumber").val();
    if (!/^\d{10,15}$/.test(phoneVal)) {
      $("#phoneError").removeClass("hidden");
      valid = false;
    } else {
      $("#phoneError").addClass("hidden");
    }

    const ageVal = parseInt($("#userAge").val());
    if (isNaN(ageVal) || ageVal < 1 || ageVal > 120) {
      $("#ageError").removeClass("hidden");
      valid = false;
    } else {
      $("#ageError").addClass("hidden");
    }

    const passVal = $("#passwordMain").val();
    if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(passVal)) {
      $("#passwordError").removeClass("hidden");
      valid = false;
    } else {
      $("#passwordError").addClass("hidden");
    }

    const confirmVal = $("#passwordConfirm").val();
    if (passVal !== confirmVal || confirmVal === "") {
      $("#confirmError").removeClass("hidden");
      valid = false;
    } else {
      $("#confirmError").addClass("hidden");
    }

    $submitBtn.prop("disabled", !valid);
  }

  $(
    "#fullName, #emailAddr, #phoneNumber, #userAge, #passwordMain, #passwordConfirm"
  ).keyup(validateInputs);

  $submitBtn.click(function (e) {
    e.preventDefault(); // منع reload
    if (!$submitBtn.prop("disabled")) {
      // هنا ضع أي عملية تريد تنفيذها عند الضغط على submit
      alert("Form submitted successfully!");
    }
  });
}
