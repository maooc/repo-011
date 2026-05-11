import { Injectable } from '@nestjs/common';
import { ResolutionType } from '../enums/resolution-type.enum';

@Injectable()
export class MockAfterSalesProvider {
  async processRefund(amount: number, serialNo: string): Promise<{ success: boolean; transactionId: string; message: string }> {
    console.log(`[Mock Payment] Processing refund of ${amount} for serialNo: ${serialNo}`);
    return {
      success: true,
      transactionId: `REFUND-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      message: 'Mock refund processed successfully',
    };
  }

  async processReplacement(
    originalSku: string,
    newSku: string,
    serialNo: string,
  ): Promise<{ success: boolean; replacementId: string; message: string }> {
    console.log(`[Mock Warehouse] Processing replacement for ${originalSku} -> ${newSku}, serialNo: ${serialNo}`);
    return {
      success: true,
      replacementId: `REPL-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      message: 'Mock replacement processed successfully',
    };
  }

  async processRepair(
    serialNo: string,
    defectDescription: string,
  ): Promise<{ success: boolean; repairId: string; message: string }> {
    console.log(`[Mock Repair] Processing repair for serialNo: ${serialNo}, defect: ${defectDescription}`);
    return {
      success: true,
      repairId: `REPAIR-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      message: 'Mock repair processed successfully',
    };
  }

  async processResolution(
    type: ResolutionType,
    serialNo: string,
    options?: {
      amount?: number;
      originalSku?: string;
      newSku?: string;
      defectDescription?: string;
    },
  ): Promise<{ success: boolean; id: string; message: string }> {
    switch (type) {
      case ResolutionType.REFUND:
        const refundResult = await this.processRefund(options?.amount || 0, serialNo);
        return { success: refundResult.success, id: refundResult.transactionId, message: refundResult.message };
      case ResolutionType.REPLACEMENT:
        const replacementResult = await this.processReplacement(options?.originalSku || '', options?.newSku || '', serialNo);
        return { success: replacementResult.success, id: replacementResult.replacementId, message: replacementResult.message };
      case ResolutionType.REPAIR:
        const repairResult = await this.processRepair(serialNo, options?.defectDescription || '');
        return { success: repairResult.success, id: repairResult.repairId, message: repairResult.message };
    }
  }
}
