import { Hono } from "hono";
import * as z from "zod";
import { zValidator } from "@hono/zod-validator";
import db from "../db/index.js";

const insuranceRoutes = new Hono();

type insurance = {
    InsuranceID : number;
    CompanyName : string;
    Contact : string;
    Email : string;
    Phone : string;
    Address : string;
}

const insuranceSchema = z.object({
    CompanyName: z.string("กรุณาระบุชื่อบริษัท")
        .min(1, "ชื่อบริษัทต้องมีความยาวอย่างน้อย 1 ตัวอักษร"),
    Contact: z.string("กรุณาระบุช่องทางติดต่อ").min(5,"ช่องทางติดต่อต้องมีความยาวอย่างน้อย 5 ตัวอักษร"),
    Email: z.string("กรุณาระบุอีเมล").email(),
    Phone: z.string("กรุณาระบุเบอร์โทรศัพท์").min(10,"เบอร์โทรศัพท์ต้องมีความยาวอย่างน้อย 10 ตัวอักษร"),
    Address: z.string("กรุณาระบุที่อยู่").min(3,"ที่อยู่ต้องมีความยาวอย่างน้อย 3 ตัวอักษร"),
});



export default insuranceRoutes;