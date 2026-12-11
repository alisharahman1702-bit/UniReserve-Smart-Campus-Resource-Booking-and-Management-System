import Resource from "../models/Resource.js";
import Booking from "../models/Booking.js";
import { RESOURCE_CATEGORIES, RESOURCE_STATUS } from "../utils/constants.js";

// GET /api/resources
// Public list. Supports ?search=name and ?category=Computer Lab.
// Archived resources are never shown here.
export const listResources = async (req, res, next) => {
  try {
    const { search, category } = req.query;

    const filter = { isArchived: false };

    if (category && RESOURCE_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (search) {
      // Case-insensitive "contains" match on the name.
      filter.name = { $regex: search, $options: "i" };
    }

    const resources = await Resource.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: resources.length, resources });
  } catch (error) {
    next(error);
  }
};

// GET /api/resources/:id  (public)
export const getResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource || resource.isArchived) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found." });
    }
    res.json({ success: true, resource });
  } catch (error) {
    next(error);
  }
};

// POST /api/resources  (admin only)
export const createResource = async (req, res, next) => {
  try {
    const { name, category, location, capacity, description, facilities, status, image } =
      req.body;

    if (!name || !category || !capacity) {
      return res.status(400).json({
        success: false,
        message: "Name, category and capacity are required.",
      });
    }
    if (!RESOURCE_CATEGORIES.includes(category)) {
      return res
        .status(400)
        .json({ success: false, message: "Category must be one of the seven allowed categories." });
    }

    const resource = await Resource.create({
      name,
      category,
      location,
      capacity,
      description,
      facilities,
      status: RESOURCE_STATUS.includes(status) ? status : "Available",
      image,
    });

    res.status(201).json({ success: true, message: "Resource created.", resource });
  } catch (error) {
    next(error);
  }
};

// PUT /api/resources/:id  (admin only)
export const updateResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found." });
    }

    const fields = ["name", "location", "capacity", "description", "facilities", "image"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) resource[f] = req.body[f];
    });

    if (req.body.category !== undefined) {
      if (!RESOURCE_CATEGORIES.includes(req.body.category)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid category." });
      }
      resource.category = req.body.category;
    }
    if (req.body.status !== undefined) {
      if (!RESOURCE_STATUS.includes(req.body.status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status." });
      }
      resource.status = req.body.status;
    }

    await resource.save();
    res.json({ success: true, message: "Resource updated.", resource });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/resources/:id  (admin only)
// We ARCHIVE instead of hard-deleting so booking history is preserved.
export const archiveResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res
        .status(404)
        .json({ success: false, message: "Resource not found." });
    }

    resource.isArchived = true;
    resource.status = "Unavailable";
    await resource.save();

    res.json({
      success: true,
      message: "Resource archived. Existing booking history is preserved.",
    });
  } catch (error) {
    next(error);
  }
};
