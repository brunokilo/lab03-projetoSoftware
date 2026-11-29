import { Request, Response } from "express";
import { ResgateService } from "../services/ResgateService";

export class ResgateController {
  private service = new ResgateService();
  
  resgatar = async (req: Request, res: Response) => {
    res.status(201).json(await this.service.resgatar(req.usuario!.id, req.body ?? {}));
  };

  // A empresa vem do token: ela só enxerga e confirma os próprios cupons
  consultarCupom = async (req: Request<{ codigo: string }>, res: Response) => {
    res.json(await this.service.consultarCupom(req.usuario!.id, req.params.codigo));
  };

  usarCupom = async (req: Request<{ codigo: string }>, res: Response) => {
    res.json(await this.service.usarCupom(req.usuario!.id, req.params.codigo));
  };
}
