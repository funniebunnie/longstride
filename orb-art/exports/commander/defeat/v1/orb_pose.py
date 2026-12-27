"""One Commander defeat key pose, authored for the published 256px idle cell."""
import math
import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image, ImageDraw
from comfy import model_management as mm


class CommanderPose:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"image": ("IMAGE",), "mask": ("MASK",),
                "bow_degrees": ("INT", {"default": 24, "min": 18, "max": 27}),
                "shield_drop": ("INT", {"default": 23, "min": 18, "max": 25})}}

    RETURN_TYPES = ("IMAGE",)
    FUNCTION = "pose"
    CATEGORY = "Dungeon Orbs"

    def pose(self, image, mask, bow_degrees, shield_drop):
        if image.shape != (1,256,256,3) or mask.shape != (1,256,256):
            raise ValueError("Use one transparent 256px Commander idle cell")
        device = mm.get_torch_device()
        gpu = device.type == 'cuda'
        if gpu:
            torch.cuda.synchronize(device)
            torch.cuda.reset_peak_memory_stats(device)
        rgb = image[0].to(device)
        alpha = (1-mask[0].to(device)).unsqueeze(-1)
        y,x = torch.meshgrid(*(torch.arange(256,device=device,dtype=torch.float32) for _ in range(2)),indexing='ij')

        def shape(points):
            m = Image.new("L",(1024,1024))
            ImageDraw.Draw(m).polygon([(4*a,4*b) for a,b in points], fill=255)
            arr = np.array(m.resize((256,256),Image.Resampling.BOX))
            return torch.tensor(arr,device=device,dtype=torch.float32).unsqueeze(-1)/255

        def layer(color, a):
            return torch.cat((color*a,a),dim=-1)

        def place(pic, pivot, delta, angle):
            u,v = pivot
            dx,dy = delta
            c,s = math.cos(math.radians(angle)),math.sin(math.radians(angle))
            X,Y = x-u-dx,y-v-dy
            grid = torch.stack((c*X+s*Y+u,-s*X+c*Y+v),dim=-1)
            return F.grid_sample(pic.permute(2,0,1)[None],(grid[None]+.5)/128-1,
                align_corners=False)[0].permute(1,2,0)

        def over(front,back):
            return front + back*(1-front[...,3:])

        # Head follows the beard outline. Keep the near pauldron and both boots fixed.
        head = shape([(0,0),(255,0),(255,130),(214,130),(203,133),(199,145),
            (191,154),(195,169),(206,182),(203,193),(195,199),(180,194),
            (176,173),(171,151),(160,153),(155,166),(165,183),(161,198),
            (146,202),(133,194),(132,176),(136,161),(127,155),(119,145),
            (115,136),(108,120),(96,108),(83,103),(65,104),(47,114),(0,120)])
        shield = shape([(206,133),(215,133),(226,127),(255,127),(255,229),(209,221),
                        (199,205),(201,197),(205,191),(204,180),(198,173),(196,151)])
        body = layer(rgb,alpha*(1-head)*(1-shield)*((x<203)|(y>138)).unsqueeze(-1))
        # Underpaint the collar behind the tilted beard.
        collar = shape([(69,98),(109,91),(144,110),(192,131),(211,164),(211,214),(200,214),
                       (147,210),(113,180),(89,140)])
        under = torch.tensor([.18,.045,.085],device=device)
        shadow = shape([(56,109),(62,106),(67,100),(68,93),(83,94),(110,113),(95,128),(69,116)])
        body = over(body,layer(under,torch.maximum(collar,shadow)))
        belt = shape([(155,163),(178,164),(178,184),(155,184)])
        body = over(place(layer(rgb,alpha*belt),(166,174),(-19,16),8),body)
        guard = place(layer(rgb,alpha*shield),(214,175),(3,shield_drop),11)
        # Closed lids replace only the visible whites and pupils.
        face = rgb
        for points,col in [
          ([(135,78),(142,78),(160,82),(158,91),(145,92),(138,87)], [.96,.57,.36]),
          ([(169,82),(181,79),(182,90),(174,91)], [.90,.47,.29]),
          ([(136,80),(142,84),(148,85),(159,83),(157,86),(148,88),(142,87)], [.18,.035,.048]),
          ([(171,84),(176,85),(181,82),(179,87),(173,88)], [.18,.035,.048])]:
            face = torch.lerp(face,torch.tensor(col,device=device),shape(points))
        bowed = place(layer(face,alpha*head),(133,119),(2,17),bow_degrees)
        out = over(bowed,over(guard,body))
        a = out[...,3:]
        rgba = torch.cat(((out[...,:3]/a.clamp_min(1e-6)).clamp(0,1),a.clamp(0,1)),dim=-1)
        result = rgba[None].cpu()
        if gpu:
            torch.cuda.synchronize(device)
            print("Commander pose:",torch.cuda.get_device_name(device),
                  "peak allocated bytes",torch.cuda.max_memory_allocated(device),
                  "peak reserved bytes",torch.cuda.max_memory_reserved(device),flush=True)
        return (result,)


NODE_CLASS_MAPPINGS = {"DungeonOrbsCommanderPose": CommanderPose}
NODE_DISPLAY_NAME_MAPPINGS = {"DungeonOrbsCommanderPose": "Commander • Defeat Pose"}
