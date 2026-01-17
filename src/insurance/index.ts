import { Hono } from "hono";
import * as z from "zod";
import { zValidator } from "@hono/zod-validator";
import db from "../db/index.js";

//67022681 Panyaporn Phonsa

const insuranceRoutes = new Hono();

type Insurance = {
    InsuranceID: number;
    CompanyName: string;
    Contact: string;
    Email: string;
    Phone: string;
    Address: string;
}

const insuranceSchema = z.object({
    CompanyName: z.string("กรุณาระบุชื่อบริษัท")
        .min(1, "ชื่อบริษัทต้องมีความยาวอย่างน้อย 1 ตัวอักษร"),
    Contact: z.string("กรุณาระบุช่องทางติดต่อ").min(5, "ช่องทางติดต่อต้องมีความยาวอย่างน้อย 5 ตัวอักษร"),
    Email: z.string("กรุณาระบุอีเมล").email(),
    Phone: z.string("กรุณาระบุเบอร์โทรศัพท์").min(10, "เบอร์โทรศัพท์ต้องมีความยาวอย่างน้อย 10 ตัวอักษร"),
    Address: z.string("กรุณาระบุที่อยู่").min(3, "ที่อยู่ต้องมีความยาวอย่างน้อย 3 ตัวอักษร"),
});

insuranceRoutes.get('/', async (c) => {
    const sql = 'SELECT * FROM insurances';
    const stmt = db.prepare<[], Insurance>(sql);
    const insurances: Insurance[] = stmt.all();

    return c.json({ message: 'List of insurance companies', data: insurances });
});

insuranceRoutes.get('/:id', async (c) => {
    const id = c.req.param('id');
    const sql = 'SELECT * FROM insurances WHERE InsuranceID = @id';
    const stmt = db.prepare<{ id: number }, Insurance>(sql);
    const insurance = stmt.get({ id: parseInt(id) });
    if (!insurance) {
        return c.json({ message: 'Insurance company not found' }, 404);
    }
    return c.json({ message: `Insurance company details for id: ${id}`, data: insurance });
});

insuranceRoutes.post('/', zValidator('json', insuranceSchema, (result, c) => {
    if (!result.success) {
        return c.json({
            message: "Validation Failed",
            errors: result.error.issues
        }
            , 400)
    }
})
    , async (c) => {
        const body = await c.req.valid('json');
        let sql = `INSERT INTO insurances (CompanyName, Contact, Email, Phone, Address)
                 VALUES (@CompanyName, @Contact, @Email, @Phone, @Address)`;

        let stmt = db.prepare<Omit<Insurance, "InsuranceID">>(sql);
        let result = stmt.run(body);

        if (result.changes === 0) {
            return c.json({ message: 'Failed to create insurance company' }, 500);
        }
        let lastRowid = result.lastInsertRowid as number;

        let sql2 = 'SELECT * FROM insurances WHERE InsuranceID =  @id';
        let stmt2 = db.prepare<{ id: number }, Insurance>(sql2);
        let newInsurance = stmt2.get({ id: lastRowid });

        return c.json({
            message: "Insurance company created",
            data: newInsurance
        }, 201)
    });

insuranceRoutes.put(
    '/:id',
    zValidator('json', insuranceSchema, (result, c) => {
        if (!result.success) {
            return c.json({
                message: "Validation Failed",
                errors: result.error.issues
            }, 400);
        }
    }),
    async (c) => {
        const id = c.req.param('id');

        const body = c.req.valid('json');

        let sql = `
            UPDATE insurances
            SET CompanyName = @CompanyName,
                Contact     = @Contact,
                Email       = @Email,
                Phone       = @Phone,
                Address     = @Address
            WHERE InsuranceID = @InsuranceID
          `;

        let stmt = db.prepare<{
            InsuranceID: number;
            CompanyName: string;
            Contact: string;
            Email: string;
            Phone: string;
            Address: string;
        }>(sql);

        let result = stmt.run({
            InsuranceID: parseInt(id),
            ...body
        });

        if (result.changes === 0) {
            return c.json({ message: 'Insurance company not found or no changes' }, 404);
        }

        let sql2 = 'SELECT * FROM insurances WHERE InsuranceID = @id';
        let stmt2 = db.prepare<{ id: number }, Insurance>(sql2);
        let updatedInsurance = stmt2.get({ id: parseInt(id) });

        return c.json({
            message: "Insurance company updated",
            data: updatedInsurance
        });
    }
);

insuranceRoutes.delete('/:id', async (c) => {
    const id = c.req.param('id');

    let sql = 'DELETE FROM insurances WHERE InsuranceID = @id';
    let stmt = db.prepare<{ id: number }>(sql);
    let result = stmt.run({ id: parseInt(id) });

    if (result.changes === 0) {
        return c.json({ message: 'Insurance company not found' }, 404);
    }

    return c.json({ message: 'Insurance company deleted successfully' });
});



export default insuranceRoutes;