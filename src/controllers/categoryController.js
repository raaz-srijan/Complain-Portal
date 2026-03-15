const Category = require("../models/categorySchema");

async function addCat(req, res) {
    try {
        const {name, description} = req.body;
        if(!name || !description)
            return res.status(400).json({success:false, message:"Please fill all the required fields"});

        const existCat = await Category.findOne({name:name.toLowerCase().trim()});
        if(existCat)
            return res.status(400).json({success:false, messsage:"Category with the same name already existed"});

        const newCat = await Category.create({name:name.toLowerCase().trim(), description:description.trim(), isActive:true});

        return res.status(201).json({success:true, message:"Category added successfully", newCat});
    } catch (error) {
        return res.status(500).json({success:false, message:"Internal Server Error", error:error.message});
    }
}


async function updateCat(req, res) {
    try {
        const {catId} = req.params;
        const {name, description, isActive} = req.body;

        const existCat = await Category.findById(catId);
        if(!existCat)
            return res.status(404).json({success:false, message:"Category id not found"});

        const updatedData = {};

        if (name) updatedData.name = name.toLowerCase().trim();
        if (description) updatedData.description = description.trim()
        if (isActive !== undefined) updatedData.isActive = isActive;

        const newCat = await Category.findByIdAndUpdate(catId, updatedData, {new:true});

        return res.status(200).json({success:true, message:"Category updated successfully", newCat});
    } catch (error) {
        return res.status(500).json({success:false, message:"Internal Server Error", error:error.message});
    }
}


async function deleteCat(req, res) {
    try {
        const {catId} = req.params;

        const findCat = await Category.findByIdAndDelete(catId);

        if(!findCat)
            return res.status(404).json({success:false, message:"Category id not found"});
        
        return res.status(200).json({success:true, message:"Category deleted successfully"});

    } catch (error) {
        return res.status(500).json({success:false, message:"Internal Server Error", error:error.message});
    }
}


async function getCategories(req, res) {
    try {
        const categories = await Category.find({isActive:true});

        if(!categories)
            return res.status(404).json({success:false, message:"No category found"});

        return res.status(200).json({success:true, message:"Categories fetched successfully", categories});
    } catch (error) {
        return res.status(500).json({success:false, message:"Internal Server Error", error:error.message});
    }
}


async function getCategoryById(req, res) {
    try {
        const {catId} = req.params;

        const category = await Category.findById(catId);
        if(!category)
            return res.status(404).json({success:false, message:"Invalid category id"});
        if(!category.isActive)
            return res.status(403).json({success:false, message:"Category is not active yet"});

        return res.status(200).json({success:true, message:"Category fetched successfully", category});
    } catch (error) {
        return res.status(500).json({success:false, message:"Internal Server Error", error:error.message});
    }
}

async function getCategoriesForMod(req, res) {
    try {
        const { catId } = req.params;

        if (catId) {
            const category = await Category.findById(catId);

            if (!category) 
                return res.status(404).json({success: false, message: "Category not found"});
            

            return res.status(200).json({success: true,category});
        }

        const categories = await Category.find();

        return res.status(200).json({success: true, categories});

    } catch (error) {
        return res.status(500).json({success: false,message: "Internal Server Error",error: error.message});
    }
}

module.exports = {addCat, updateCat, deleteCat, getCategories, getCategoryById, getCategoriesForMod}