import Contact from "../models/Contact.js";

export const getContactPage = (req, res) => {
  res.render("pages/contact", {
    title: "Contact Us",
    message: ""
  });
};

export const submitContactForm = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.render("pages/contact", {
        title: "Contact Us",
        message: "All fields are required."
      });
    }

    await Contact.create({
      name,
      email,
      message
    });

    res.render("pages/contact", {
      title: "Contact Us",
      message: "Your message has been sent successfully."
    });
  } catch (error) {
    console.log("CONTACT FORM ERROR:", error.message);

    res.render("pages/contact", {
      title: "Contact Us",
      message: "Something went wrong. Please try again."
    });
  }
};