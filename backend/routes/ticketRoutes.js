const express = require("express");
const Ticket = require("../models/Ticket");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================
   CREATE TICKET (EMPLOYEE)
========================= */
router.post("/create", protect, async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority,
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Ticket created successfully",
      ticket
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
/* =========================
   VIEW TICKETS
========================= */
router.get("/", protect, async (req, res) => {
    try {
      let tickets;
  
      // Employee → see only own tickets
      if (req.user.role === "Employee") {
        tickets = await Ticket.find({ createdBy: req.user.id });
      } 
      // IT / Admin → see all tickets
      else {
        tickets = await Ticket.find();
      }
  
      res.json({
        count: tickets.length,
        tickets
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  /* =========================
   ASSIGN TICKET (ADMIN)
========================= */
router.put("/assign/:ticketId", protect, async (req, res) => {
    try {
      // allow only Admin
      if (req.user.role !== "Admin") {
        return res.status(403).json({ message: "Access denied. Admin only." });
      }
  
      const { assignedTo } = req.body;
  
      const ticket = await Ticket.findById(req.params.ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
  
      ticket.assignedTo = assignedTo;
      ticket.status = "Assigned";
  
      await ticket.save();
  
      res.json({
        message: "Ticket assigned successfully",
        ticket
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });
  /* =========================
   UPDATE TICKET STATUS (IT)
========================= */
router.put("/update-status/:ticketId", protect, async (req, res) => {
  try {
    // allow only IT staff
    if (req.user.role !== "IT") {
      return res.status(403).json({ message: "Access denied. IT staff only." });
    }

    const { status } = req.body;

    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    // ensure ticket is assigned to this IT user
    if (ticket.assignedTo?.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You are not assigned to this ticket" });
    }

    ticket.status = status;
    await ticket.save();

    res.json({
      message: "Ticket status updated successfully",
      ticket
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

  
  
