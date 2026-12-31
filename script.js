const questions = [
  ["website_quality","How would you rate the overall quality of the webpage or digital product we delivered?"],
  ["website_structure","How would you rate the structure and organisation of the webpage (sections, navigation and content flow)?"],
  ["website_design","How would you rate the visual design and appearance of the webpage?"],
  ["ease_of_use","How easy was the website or product to use and navigate?"],
  ["mobile_experience","How well did the webpage work on your phone or other screen sizes?"],
  ["functionality","How well did the features and functions work as expected?"],
  ["loading_speed","How would you rate the webpage's loading speed and performance?"],
  ["understanding_requirements","How well did we understand and meet your requirements?"],
  ["communication","How would you rate the clarity and helpfulness of our communication?"],
  ["response_time","How would you rate our response time when you contacted us?"],
  ["updates","How would you rate how regularly we kept you informed about progress?"],
  ["professionalism","How would you rate the professionalism and formality of our customer service representative?"],
  ["respect_courtesy","How would you rate the respect, courtesy and patience shown by our representative?"],
  ["delivery_time","How would you rate the time taken to complete and deliver your project?"],
  ["value","How would you rate the value you received for the amount paid?"]
];
const scale = ["Very poor","Poor","Fair","Good","Excellent"];
const container = document.querySelector("#rating-questions");
questions.forEach(([name, question], index) => {
  const item = document.createElement("fieldset");
  item.className = "question";
  item.innerHTML = `<legend class="question-title">${index + 1}. ${question}</legend><div class="rating-options">${scale.map((word, i) => `<label class="rating-option"><input type="radio" name="${name}" value="${i + 1}" required><span class="rate-num">${i + 1}</span><span class="rate-word">${word}</span></label>`).join("")}</div>`;
  container.append(item);
});

const form = document.querySelector("#feedback-form");
const message = document.querySelector("#form-message");
const button = form.querySelector(".submit-button");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  const selectedServices = [...form.querySelectorAll('input[name="service"]:checked')].map(input => input.value);
  if (!selectedServices.length) {
    message.textContent = "Please select at least one service and complete all 15 ratings.";
    form.querySelector('input[name="service"]')?.focus();
    return;
  }
  if (!form.reportValidity()) {
    message.textContent = "Please complete all 15 ratings before submitting.";
    const firstMissing = form.querySelector(":invalid");
    firstMissing?.focus();
    return;
  }
  const data = Object.fromEntries(new FormData(form).entries());
  data.service = selectedServices;
  data.ratings = Object.fromEntries(questions.map(([key]) => [key, data[key]]));
  questions.forEach(([key]) => delete data[key]);
  button.disabled = true;
  button.innerHTML = "Sending feedback…";
  try {
    const response = await fetch("/.netlify/functions/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "We couldn't send your feedback. Please try again.");
    form.reset();
    message.textContent = "Thank you! Your feedback has been sent successfully.";
    message.classList.add("success");
    window.scrollTo({ top: document.querySelector(".submit-area").offsetTop - 100, behavior: "smooth" });
  } catch (error) {
    message.classList.remove("success");
    message.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    button.disabled = false;
    button.innerHTML = 'Send my feedback <span aria-hidden="true">→</span>';
  }
});